import { toJSONSchema, type ZodType } from "zod/v4";

/**
 * Groq's strict json_schema mode requires a plain JSON Schema object with no
 * top-level metadata like $schema. Zod v4's native toJSONSchema() already
 * emits `additionalProperties: false` plus every field in `required` at
 * every nesting level — exactly what strict mode needs — so no extra
 * transformation is needed beyond stripping that one key.
 */
export function toStrictJsonSchema(schema: ZodType): Record<string, unknown> {
  const jsonSchema = toJSONSchema(schema) as Record<string, unknown>;
  delete jsonSchema.$schema;
  return jsonSchema;
}
