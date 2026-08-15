import Groq from "groq-sdk";

let client: Groq | null = null;

/** Lazily constructed so the module can be imported even when no key is set. */
export function getGroqClient(): Groq {
  if (!client) {
    // maxRetries: 0 — the SDK's default retry honors the `retry-after` header
    // on 429s, which on the free tier can mean a single call blocks for
    // 20-50s. With several independent problems to generate per run, failing
    // fast and moving to the next problem makes far better use of the time
    // budget than blocking-retrying one call (the per-minute token window
    // naturally frees up again by the time we get back around).
    client = new Groq({ apiKey: process.env.GROQ_API_KEY, maxRetries: 0 });
  }
  return client;
}

export function isAIConfigured(): boolean {
  return Boolean(process.env.GROQ_API_KEY);
}
