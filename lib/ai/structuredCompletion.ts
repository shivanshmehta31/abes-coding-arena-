import type { ZodType, z } from "zod/v4";
import { getGroqClient } from "./groqClient";
import { toStrictJsonSchema } from "./jsonSchema";

interface StructuredCompletionParams<Schema extends ZodType> {
  model: string;
  prompt: string;
  schema: Schema;
  /** a-z, A-Z, 0-9, underscores/dashes only, max 64 chars. */
  schemaName: string;
  maxCompletionTokens?: number;
  reasoningEffort?: "low" | "medium" | "high";
}

/**
 * One structured Groq chat completion, validated against the given Zod
 * schema. Returns null (never throws) on anything short of a clean,
 * schema-valid result — refusal to publish is always the safe default here.
 */
export async function generateStructured<Schema extends ZodType>(
  params: StructuredCompletionParams<Schema>
): Promise<z.infer<Schema> | null> {
  const client = getGroqClient();
  const response = await client.chat.completions.create({
    model: params.model,
    messages: [{ role: "user", content: params.prompt }],
    max_completion_tokens: params.maxCompletionTokens ?? 6000,
    reasoning_effort: params.reasoningEffort ?? "medium",
    reasoning_format: "hidden",
    response_format: {
      type: "json_schema",
      json_schema: {
        name: params.schemaName,
        strict: true,
        schema: toStrictJsonSchema(params.schema),
      },
    },
  });

  const choice = response.choices[0];
  if (!choice?.message?.content) {
    console.error(`[ai] Groq (${params.schemaName}) returned no content (finish_reason: ${choice?.finish_reason})`);
    return null;
  }
  if (choice.finish_reason !== "stop") {
    console.error(`[ai] Groq (${params.schemaName}) finished abnormally: ${choice.finish_reason}`);
    return null;
  }

  let raw: unknown;
  try {
    raw = JSON.parse(choice.message.content);
  } catch (err) {
    console.error(`[ai] Groq (${params.schemaName}) returned invalid JSON:`, err);
    return null;
  }

  const parsed = params.schema.safeParse(raw);
  if (!parsed.success) {
    console.error(`[ai] Groq (${params.schemaName}) output failed schema validation:`, parsed.error.message);
    return null;
  }

  return parsed.data;
}
