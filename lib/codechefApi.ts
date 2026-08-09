import { fetchJson } from "./httpJson";
import type { Contest, ContestEditorial } from "./types";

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

export interface CodeChefContests {
  upcoming: Contest[];
  latestCompleted: ContestEditorial | null;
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

  // CodeChef's public (unauthenticated) contest endpoint doesn't return a
  // problem list, so we surface the contest itself honestly with no problems
  // rather than fabricate any — the UI shows a "not available" state for this.
  const latestCompleted: ContestEditorial | null = latestRaw
    ? { contest: contestFromRaw(latestRaw), locked: false, problems: [] }
    : null;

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
