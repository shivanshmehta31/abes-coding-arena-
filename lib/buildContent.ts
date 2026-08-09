import * as leetcode from "./leetcodeApi";
import * as codechef from "./codechefApi";
import { generateDailyProblemSolution, generateEditorialWriteup } from "./ai/generateSolution";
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
  const solution = await generateDailyProblemSolution({
    title: problem.title,
    difficulty: problem.difficulty,
    topics: problem.topics,
    url: problem.url,
  });
  return { ...problem, solution };
}

async function attachEditorialContent(editorial: ContestEditorial | null): Promise<ContestEditorial | null> {
  if (!editorial) return null;
  const problems = await Promise.all(
    editorial.problems.map(async (problem) => {
      const content = await generateEditorialWriteup({
        title: problem.title,
        difficulty: problem.difficulty,
        topics: problem.topics,
        url: problem.url,
      });
      return { ...problem, content };
    })
  );
  return { ...editorial, problems };
}

export async function buildContent(): Promise<Content> {
  const [dailyProblem, leetcodeContests, leetcodeEditorial, codechefContests] = await Promise.all([
    safely("LeetCode daily problem", leetcode.fetchDailyProblem, null),
    safely("LeetCode upcoming contests", leetcode.fetchUpcomingContests, []),
    safely("LeetCode latest contest editorial", leetcode.fetchLatestCompletedContestEditorial, null),
    safely("CodeChef contests", codechef.fetchContests, { upcoming: [], latestCompleted: null }),
  ]);

  // AI generation is a no-op (returns null/unchanged) when ANTHROPIC_API_KEY
  // isn't set, so this is safe to always run — it just fans out in parallel.
  const [dailyProblemWithSolution, leetcodeEditorialWithAI, codechefEditorialWithAI] = await Promise.all([
    safely("AI daily problem solution", () => attachDailyProblemSolution(dailyProblem), dailyProblem),
    safely("AI LeetCode editorial content", () => attachEditorialContent(leetcodeEditorial), leetcodeEditorial),
    safely(
      "AI CodeChef editorial content",
      () => attachEditorialContent(codechefContests.latestCompleted),
      codechefContests.latestCompleted
    ),
  ]);

  const solutions: ContestEditorial[] = [leetcodeEditorialWithAI, codechefEditorialWithAI].filter(
    (entry): entry is ContestEditorial => entry !== null
  );

  return {
    lastUpdated: new Date().toISOString(),
    leetcode: {
      dailyProblem: dailyProblemWithSolution,
      contests: leetcodeContests,
    },
    codechef: {
      contests: codechefContests.upcoming,
    },
    solutions,
  };
}
