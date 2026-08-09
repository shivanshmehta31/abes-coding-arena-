import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { getAnthropicClient, isAIConfigured } from "./anthropicClient";
import { DailyProblemSolutionSchema, EditorialWriteupSchema } from "./schemas";
import { staticCodeCheck, hasBigO } from "./staticChecks";
import { judgeSolutionQuality } from "./validateSolution";
import type { DailyProblemSolution, EditorialWriteup } from "@/lib/types";

const MODEL = "claude-opus-5";
const MAX_TOKENS = 8000;

interface ProblemMeta {
  title: string;
  difficulty: string;
  topics: string[];
  url: string;
}

function problemPreamble(problem: ProblemMeta): string {
  return `You have NOT been given the full problem statement — only its title, difficulty, and topics. Work from what a problem with this exact title, on this platform, is known to ask. If you are not fully certain of the precise original problem, choose the most natural, canonical problem matching this title/difficulty/topics, and solve that one consistently across every field below — never mix details from two different problems.

Title: ${problem.title}
Difficulty: ${problem.difficulty}
Topics: ${problem.topics.join(", ") || "none given"}
Original problem: ${problem.url}`;
}

function buildDailyProblemPrompt(problem: ProblemMeta): string {
  return `You are writing a student-friendly competitive programming solution write-up.

${problemPreamble(problem)}

Produce:
- hint: a short nudge toward the approach without revealing the full solution.
- approach: the optimal approach, written for a student who knows basic data structures and algorithms.
- steps: 4-6 numbered implementation steps.
- timeComplexity / spaceComplexity: the true Big-O complexity of the approach you describe.
- code: correct, compilable, idiomatic solutions in Python, C++, and Java that all implement the exact same approach you described.

Prioritize correctness and an optimal or near-optimal approach over cleverness.`;
}

function buildEditorialPrompt(problem: ProblemMeta): string {
  return `You are writing a student-friendly contest editorial for one problem.

${problemPreamble(problem)}

Produce:
- explanation: a concise, original explanation of the problem and its optimal solution.
- approach: the algorithmic approach used, in enough detail to implement it.
- timeComplexity / spaceComplexity: the true Big-O complexity of the approach you describe.
- code: correct, compilable, idiomatic solutions in Python, C++, and Java that all implement the exact same approach you described.

Prioritize correctness and an optimal or near-optimal approach over cleverness.`;
}

export async function generateDailyProblemSolution(
  problem: ProblemMeta
): Promise<DailyProblemSolution | null> {
  if (!isAIConfigured()) return null;

  try {
    const client = getAnthropicClient();
    const response = await client.messages.parse({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [{ role: "user", content: buildDailyProblemPrompt(problem) }],
      output_config: { format: zodOutputFormat(DailyProblemSolutionSchema) },
    });

    if (response.stop_reason === "refusal" || !response.parsed_output) {
      console.error(`[ai] Daily problem solution generation failed for "${problem.title}": ${response.stop_reason}`);
      return null;
    }

    const solution = response.parsed_output;

    // Tier 1: fast, free, deterministic checks — skip the paid judge call if these fail.
    const basicValid =
      solution.hint.trim().length > 0 &&
      solution.approach.trim().length > 20 &&
      solution.steps.length >= 2 &&
      hasBigO(solution.timeComplexity) &&
      hasBigO(solution.spaceComplexity);
    const staticCheck = staticCodeCheck(solution.code);

    if (!basicValid || !staticCheck.ok) {
      console.error(
        `[ai] Generated solution for "${problem.title}" failed static validation: ${staticCheck.reason ?? "missing required fields"}`
      );
      return null;
    }

    // Tier 2: independent LLM judge — catches things static checks can't (does
    // the code actually implement the described approach, is the complexity
    // claim consistent with what the code does, does it address this problem).
    const writeup = `Hint: ${solution.hint}\n\nApproach: ${solution.approach}\n\nSteps:\n${solution.steps
      .map((step, i) => `${i + 1}. ${step}`)
      .join("\n")}`;
    const judged = await judgeSolutionQuality({
      title: problem.title,
      difficulty: problem.difficulty,
      topics: problem.topics,
      writeup,
      timeComplexity: solution.timeComplexity,
      spaceComplexity: solution.spaceComplexity,
      code: solution.code,
    });

    return judged ? solution : null;
  } catch (err) {
    console.error(`[ai] Daily problem solution generation errored for "${problem.title}":`, err);
    return null;
  }
}

export async function generateEditorialWriteup(
  problem: ProblemMeta
): Promise<EditorialWriteup | null> {
  if (!isAIConfigured()) return null;

  try {
    const client = getAnthropicClient();
    const response = await client.messages.parse({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [{ role: "user", content: buildEditorialPrompt(problem) }],
      output_config: { format: zodOutputFormat(EditorialWriteupSchema) },
    });

    if (response.stop_reason === "refusal" || !response.parsed_output) {
      console.error(`[ai] Editorial writeup generation failed for "${problem.title}": ${response.stop_reason}`);
      return null;
    }

    const writeupData = response.parsed_output;

    const basicValid =
      writeupData.explanation.trim().length > 20 &&
      writeupData.approach.trim().length > 20 &&
      hasBigO(writeupData.timeComplexity) &&
      hasBigO(writeupData.spaceComplexity);
    const staticCheck = staticCodeCheck(writeupData.code);

    if (!basicValid || !staticCheck.ok) {
      console.error(
        `[ai] Generated editorial for "${problem.title}" failed static validation: ${staticCheck.reason ?? "missing required fields"}`
      );
      return null;
    }

    const writeupText = `Explanation: ${writeupData.explanation}\n\nApproach: ${writeupData.approach}`;
    const judged = await judgeSolutionQuality({
      title: problem.title,
      difficulty: problem.difficulty,
      topics: problem.topics,
      writeup: writeupText,
      timeComplexity: writeupData.timeComplexity,
      spaceComplexity: writeupData.spaceComplexity,
      code: writeupData.code,
    });

    return judged ? writeupData : null;
  } catch (err) {
    console.error(`[ai] Editorial writeup generation errored for "${problem.title}":`, err);
    return null;
  }
}
