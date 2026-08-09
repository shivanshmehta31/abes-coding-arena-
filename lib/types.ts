export type Difficulty = "Easy" | "Medium" | "Hard";
export type Platform = "LeetCode" | "CodeChef";

export interface CodeSolutions {
  python: string;
  cpp: string;
  java: string;
}

export interface DailyProblemSolution {
  hint: string;
  approach: string;
  steps: string[];
  timeComplexity: string;
  spaceComplexity: string;
  code: CodeSolutions;
}

export interface DailyProblem {
  title: string;
  difficulty: Difficulty;
  topics: string[];
  url: string;
  date: string; // ISO date
  summary: string;
  // Null until the AI solution-generation module (Phase 4) has produced and
  // validated a write-up for today's problem.
  solution: DailyProblemSolution | null;
}

export interface Contest {
  id: string;
  platform: Platform;
  name: string;
  url: string;
  startTime: string; // ISO 8601 UTC
  endTime: string; // ISO 8601 UTC
  durationMinutes: number;
}

export interface EditorialWriteup {
  explanation: string;
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
  code: CodeSolutions;
}

export interface EditorialProblem {
  title: string;
  difficulty: Difficulty;
  topics: string[];
  url: string;
  // Null until the AI solution-generation module (Phase 4) has produced and
  // validated a write-up for this problem.
  content: EditorialWriteup | null;
}

export interface ContestEditorial {
  contest: Contest;
  locked: boolean;
  message?: string;
  problems: EditorialProblem[];
}

export interface Content {
  lastUpdated: string; // ISO 8601 UTC
  leetcode: {
    dailyProblem: DailyProblem | null;
    contests: Contest[];
  };
  codechef: {
    contests: Contest[];
  };
  solutions: ContestEditorial[];
}
