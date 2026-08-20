import { fetchJson } from "./httpJson";
import type { Contest, ContestEditorial, Difficulty, EditorialProblem } from "./types";

const CONTESTS_URL = "https://www.codechef.com/api/list/contests/all";

interface RawContest {
  contest_code: string;
  contest_name: string;
  contest_start_date_iso: string;
  contest_end_date_iso: string;
  contest_duration: string;
}

interface ContestsListResponse {
  status: string;
  present_contests: RawContest[];
  future_contests: RawContest[];
  past_contests: RawContest[];
}

interface RawProblemSummary {
  code: string;
  name: string;
}

interface ChildContest {
  contest_code: string;
}

interface ContestDetailResponse {
  // The API returns `[]` (not `{}`) when a contest has no problems attached
  // directly — e.g. a "Starters" parent contest, whose problems only live
  // under its per-division child contests.
  problems: Record<string, RawProblemSummary> | [];
  child_contests?: Record<string, ChildContest>;
}

interface ProblemDetailResponse {
  difficulty_rating?: number;
  computed_tags?: string[];
}

export interface CodeChefContests {
  upcoming: Contest[];
  latestCompleted: ContestEditorial | null;
}

function bucketDifficulty(rating: number | undefined): Difficulty {
  if (!rating || rating <= 0) return "Medium";
  if (rating <= 1000) return "Easy";
  if (rating <= 1800) return "Medium";
  return "Hard";
}

interface ProblemRef {
  code: string;
  contestCode: string;
  name: string;
}

// CodeChef's per-contest endpoint nests real problems either directly, or —
// for divisional contests like Starters — only under a child division
// contest (all divisions of a round share the same problem set, so the
// first one is enough).
async function fetchContestProblemRefs(contestCode: string): Promise<ProblemRef[]> {
  const detail = await fetchJson<ContestDetailResponse>(
    `https://www.codechef.com/api/contests/${contestCode}`
  );
  const direct = Array.isArray(detail.problems) ? [] : Object.values(detail.problems);
  if (direct.length > 0) {
    return direct.map((p) => ({ code: p.code, contestCode, name: p.name }));
  }

  const firstChild = detail.child_contests ? Object.values(detail.child_contests)[0] : undefined;
  if (!firstChild) return [];

  const childDetail = await fetchJson<ContestDetailResponse>(
    `https://www.codechef.com/api/contests/${firstChild.contest_code}`
  );
  const childProblems = Array.isArray(childDetail.problems) ? [] : Object.values(childDetail.problems);
  return childProblems.map((p) => ({ code: p.code, contestCode: firstChild.contest_code, name: p.name }));
}

async function toEditorialProblem(ref: ProblemRef): Promise<EditorialProblem> {
  const url = `https://www.codechef.com/problems/${ref.code}`;
  try {
    const detail = await fetchJson<ProblemDetailResponse>(
      `https://www.codechef.com/api/contests/${ref.contestCode}/problems/${ref.code}`
    );
    return {
      title: ref.name,
      difficulty: bucketDifficulty(detail.difficulty_rating),
      topics: detail.computed_tags ?? [],
      url,
      content: null,
    };
  } catch {
    return { title: ref.name, difficulty: "Medium", topics: [], url, content: null };
  }
}

export async function fetchContests(): Promise<CodeChefContests> {
  const data = await fetchJson<ContestsListResponse>(CONTESTS_URL);

  const upcoming = [...data.present_contests, ...data.future_contests]
    .map(contestFromRaw)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const pastSorted = [...data.past_contests].sort(
    (a, b) => new Date(b.contest_end_date_iso).getTime() - new Date(a.contest_end_date_iso).getTime()
  );
  const latestRaw = pastSorted[0];

  if (!latestRaw) {
    return { upcoming, latestCompleted: null };
  }

  // Best-effort: if the problem list can't be fetched, surface the contest
  // honestly with no problems rather than fabricate any — the UI shows a
  // "not available" state for this.
  let problems: EditorialProblem[] = [];
  try {
    const refs = await fetchContestProblemRefs(latestRaw.contest_code);
    problems = await Promise.all(refs.map(toEditorialProblem));
  } catch (err) {
    console.error(
      `[codechef] Failed to fetch problems for ${latestRaw.contest_code}:`,
      err instanceof Error ? err.message : err
    );
  }

  const latestCompleted: ContestEditorial = {
    contest: contestFromRaw(latestRaw),
    locked: false,
    problems,
  };

  return { upcoming, latestCompleted };
}

function contestFromRaw(c: RawContest): Contest {
  return {
    id: `cc-${c.contest_code}`,
    platform: "CodeChef",
    name: c.contest_name,
    url: `https://www.codechef.com/${c.contest_code}`,
    startTime: new Date(c.contest_start_date_iso).toISOString(),
    endTime: new Date(c.contest_end_date_iso).toISOString(),
    durationMinutes: Number(c.contest_duration),
  };
}
