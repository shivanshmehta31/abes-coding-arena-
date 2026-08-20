import * as leetcode from "./leetcodeApi";
import * as codechef from "./codechefApi";
import { generateDailyProblemSolution, generateEditorialWriteup } from "./ai/generateSolution";
import { cachedSolution } from "./ai/solutionCache";
import type { Content, ContestEditorial, DailyProblem } from "./types";

async function safely<T>(label: string, fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.error(`[buildContent] ${label} failed:`, err instanceof Error ? err.message : err);
    return fallback;
  }
}

async function attachDailyProblemSolution(problem: DailyProblem | null): Promise<DailyProblem | null> {
  if (!problem) return null;
  const getSolution = cachedSolution(["daily-solution", problem.date, problem.title], () =>
    generateDailyProblemSolution({
      title: problem.title,
      difficulty: problem.difficulty,
      topics: problem.topics,
      url: problem.url,
    })
  );
  const solution = await getSolution();
  return { ...problem, solution };
}

// Sequential on purpose: Groq's free tier caps tokens-per-minute per model,
// and a generate+judge pipeline for one problem (three languages of code,
// twice — once to write it, once for the judge to re-read it) can use
// several thousand tokens. Firing multiple problems at once would blow
// through that budget and start failing with 429s instead of gracefully
// falling back to the "pending" state.
//
// Each problem is wrapped in cachedSolution so a success from an earlier run
// is reused instantly instead of being regenerated — every retrigger's rate
// limit budget goes toward problems that are still missing, not ones that
// already succeeded.
async function attachEditorialContent(editorial: ContestEditorial | null): Promise<ContestEditorial | null> {
  if (!editorial) return null;
  const problems: ContestEditorial["problems"] = [];
  for (const problem of editorial.problems) {
    const getContent = cachedSolution(["editorial-solution", editorial.contest.id, problem.title], () =>
      generateEditorialWriteup({
        title: problem.title,
        difficulty: problem.difficulty,
        topics: problem.topics,
        url: problem.url,
      })
    );
    const content = await getContent();
    problems.push({ ...problem, content });
  }
  return { ...editorial, problems };
}

// Data-fetching only — no AI. This is the part wrapped by the outer content
// cache (see getCachedContent.ts). AI enrichment deliberately happens
// *outside* that cache scope: unstable_cache bypasses its own cache read
// whenever it's called while already nested inside another unstable_cache
// (Next.js treats it like a fetch with no-store in that case), so calling
// the per-problem cachedSolution() from in here would silently never hit —
// every problem would re-generate on every single run regardless of a prior
// success.
export async function fetchRawContent(): Promise<Content> {
  const [dailyProblem, leetcodeContests, leetcodeEditorial, codechefContests] = await Promise.all([
    safely("LeetCode daily problem", leetcode.fetchDailyProblem, null),
    safely("LeetCode upcoming contests", leetcode.fetchUpcomingContests, []),
    safely("LeetCode latest contest editorial", leetcode.fetchLatestCompletedContestEditorial, null),
    safely("CodeChef contests", codechef.fetchContests, { upcoming: [], latestCompleted: null }),
  ]);

  const solutions: ContestEditorial[] = [leetcodeEditorial, codechefContests.latestCompleted].filter(
    (entry): entry is ContestEditorial => entry !== null
  );

  return {
    lastUpdated: new Date().toISOString(),
    leetcode: {
      dailyProblem,
      contests: leetcodeContests,
    },
    codechef: {
      contests: codechefContests.upcoming,
    },
    solutions,
  };
}

// Must be called outside of any unstable_cache scope (see fetchRawContent
// above) so each problem's cachedSolution() persistence actually works.
// AI generation is a no-op (returns null/unchanged) when GROQ_API_KEY isn't
// set. Sequential, not parallel — see attachEditorialContent above.
export async function enrichContentWithAI(content: Content): Promise<Content> {
  const dailyProblemWithSolution = await safely(
    "AI daily problem solution",
    () => attachDailyProblemSolution(content.leetcode.dailyProblem),
    content.leetcode.dailyProblem
  );

  const solutions: ContestEditorial[] = [];
  for (const editorial of content.solutions) {
    const withAI = await safely(
      `AI editorial content for ${editorial.contest.name}`,
      () => attachEditorialContent(editorial),
      editorial
    );
    if (withAI) solutions.push(withAI);
  }

  return {
    ...content,
    leetcode: { ...content.leetcode, dailyProblem: dailyProblemWithSolution },
    solutions,
  };
}
