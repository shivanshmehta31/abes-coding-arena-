import { fetchJson } from "./httpJson";
import type { Contest, ContestEditorial, DailyProblem, Difficulty } from "./types";

const GRAPHQL_URL = "https://leetcode.com/graphql";

interface GraphQLResponse<T> {
  data: T;
}

async function graphql<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const res = await fetchJson<GraphQLResponse<T>>(GRAPHQL_URL, {
    method: "POST",
    body: { query, variables },
  });
  return res.data;
}

interface DailyQuestionResponse {
  activeDailyCodingChallengeQuestion: {
    date: string;
    link: string;
    question: {
      title: string;
      difficulty: Difficulty;
      topicTags: { name: string }[];
    };
  };
}

export async function fetchDailyProblem(): Promise<DailyProblem> {
  const data = await graphql<DailyQuestionResponse>(
    `query questionOfToday {
      activeDailyCodingChallengeQuestion {
        date
        link
        question {
          title
          difficulty
          topicTags { name }
        }
      }
    }`
  );

  const { date, link, question } = data.activeDailyCodingChallengeQuestion;
  const topics = question.topicTags.map((t) => t.name);

  return {
    title: question.title,
    difficulty: question.difficulty,
    topics: topics.length > 0 ? topics : ["Algorithms"],
    url: `https://leetcode.com${link}`,
    date,
    summary: `Today's LeetCode Problem of the Day is "${question.title}", a ${question.difficulty.toLowerCase()} problem covering ${topics.length > 0 ? topics.join(", ") : "core algorithmic concepts"}. Read the full statement and solve it directly on LeetCode using the link below.`,
    solution: null,
  };
}

interface UpcomingContestsResponse {
  upcomingContests: { title: string; titleSlug: string; startTime: number; duration: number }[];
}

export async function fetchUpcomingContests(): Promise<Contest[]> {
  const data = await graphql<UpcomingContestsResponse>(
    `query upcomingContests {
      upcomingContests { title titleSlug startTime duration }
    }`
  );

  return data.upcomingContests.map((c) => contestFromRaw(c));
}

interface PastContestsResponse {
  pastContests: {
    data: { title: string; titleSlug: string; startTime: number; duration: number }[];
  };
}

interface ContestDetailResponse {
  contest: {
    title: string;
    titleSlug: string;
    startTime: number;
    duration: number;
    questions: { title: string; titleSlug: string }[];
  } | null;
}

interface QuestionDetailResponse {
  question: {
    difficulty: Difficulty;
    topicTags: { name: string }[];
  } | null;
}

/** Difficulty labels aren't exposed per-contest-problem via the public API in a
 * batched way, so once questions are added to the main problem set we look
 * each one up individually; contests are small (4 problems) so this stays cheap. */
async function fetchQuestionMeta(titleSlug: string): Promise<{ difficulty: Difficulty; topics: string[] }> {
  try {
    const data = await graphql<QuestionDetailResponse>(
      `query q($titleSlug: String!) {
        question(titleSlug: $titleSlug) { difficulty topicTags { name } }
      }`,
      { titleSlug }
    );
    if (!data.question) throw new Error("not found");
    return {
      difficulty: data.question.difficulty,
      topics: data.question.topicTags.map((t) => t.name),
    };
  } catch {
    return { difficulty: "Medium", topics: [] };
  }
}

export async function fetchLatestCompletedContestEditorial(): Promise<ContestEditorial | null> {
  const past = await graphql<PastContestsResponse>(
    `query pastContests($pageNo: Int, $numPerPage: Int) {
      pastContests(pageNo: $pageNo, numPerPage: $numPerPage) {
        data { title titleSlug startTime duration }
      }
    }`,
    { pageNo: 1, numPerPage: 1 }
  );

  const latest = past.pastContests.data[0];
  if (!latest) return null;

  const detail = await graphql<ContestDetailResponse>(
    `query contest($titleSlug: String!) {
      contest(titleSlug: $titleSlug) {
        title titleSlug startTime duration
        questions { title titleSlug }
      }
    }`,
    { titleSlug: latest.titleSlug }
  );

  if (!detail.contest) return null;

  const problems = await Promise.all(
    detail.contest.questions.map(async (q) => {
      const meta = await fetchQuestionMeta(q.titleSlug);
      return {
        title: q.title,
        difficulty: meta.difficulty,
        topics: meta.topics.length > 0 ? meta.topics : ["Algorithms"],
        url: `https://leetcode.com/problems/${q.titleSlug}/`,
        content: null,
      };
    })
  );

  return {
    contest: contestFromRaw(detail.contest),
    locked: false,
    problems,
  };
}

function contestFromRaw(c: { title: string; titleSlug: string; startTime: number; duration: number }): Contest {
  const startMs = c.startTime * 1000;
  const endMs = startMs + c.duration * 1000;
  return {
    id: `lc-${c.titleSlug}`,
    platform: "LeetCode",
    name: c.title,
    url: `https://leetcode.com/contest/${c.titleSlug}/`,
    startTime: new Date(startMs).toISOString(),
    endTime: new Date(endMs).toISOString(),
    durationMinutes: Math.round(c.duration / 60),
  };
}
