import * as z from "zod/v4";

const CodeSolutionsSchema = z.object({
  python: z.string().describe("Complete, runnable Python 3 solution."),
  cpp: z.string().describe("Complete, compilable C++ solution."),
  java: z.string().describe("Complete, compilable Java solution."),
});

export const DailyProblemSolutionSchema = z.object({
  hint: z
    .string()
    .describe("A short hint (roughly 50 words) that nudges toward the approach without giving it away."),
  approach: z
    .string()
    .describe("A clear explanation of the optimal approach, roughly 100-150 words, for a student who knows basic DSA."),
  steps: z
    .array(z.string())
    .describe("4-6 numbered implementation steps describing how the algorithm works."),
  timeComplexity: z.string().describe("Big-O time complexity, e.g. 'O(n)'."),
  spaceComplexity: z.string().describe("Big-O space complexity, e.g. 'O(n)'."),
  code: CodeSolutionsSchema,
});

export const EditorialWriteupSchema = z.object({
  explanation: z
    .string()
    .describe("A concise, original explanation of the problem and its optimal solution, roughly 100-150 words."),
  approach: z.string().describe("A clear explanation of the algorithmic approach used."),
  timeComplexity: z.string().describe("Big-O time complexity, e.g. 'O(n log n)'."),
  spaceComplexity: z.string().describe("Big-O space complexity, e.g. 'O(n)'."),
  code: CodeSolutionsSchema,
});

/** Structured verdict from the independent LLM-as-judge validation pass. */
export const ValidationResultSchema = z.object({
  addressesProblem: z
    .boolean()
    .describe("Does the described approach plausibly solve a problem matching this exact title, difficulty, and topics?"),
  explanationMatchesCode: z
    .boolean()
    .describe("Does the code in all three languages actually implement the approach described in the write-up, not something else?"),
  complexityConsistent: z
    .boolean()
    .describe("Is the claimed time/space complexity consistent with what the code actually does (loop nesting, recursion, data structures used)?"),
  codeSyntacticallyValid: z
    .boolean()
    .describe("Is the code in each language syntactically well-formed, complete, and free of placeholders, pseudocode, or truncation?"),
  reason: z.string().describe("One brief sentence explaining any failing check, or 'OK' if everything passes."),
});
