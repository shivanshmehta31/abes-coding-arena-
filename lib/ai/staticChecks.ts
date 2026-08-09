import type { CodeSolutions } from "@/lib/types";

const PLACEHOLDER_PATTERN =
  /\bTODO\b|\bFIXME\b|NotImplementedError|\bpseudocode\b|\.\.\.\s*(\n|$)|\/\*\s*implement|#\s*implement/i;

const MIN_CODE_LENGTH = 40;

/**
 * Bracket-balance check that's at least aware of strings and comments, so it
 * doesn't false-positive on a brace inside a string literal. Not a real
 * parser — just enough to catch truncated or malformed generations.
 */
function bracketsBalanced(code: string): boolean {
  const closers: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const stack: string[] = [];
  let stringChar: string | null = null;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const next = code[i + 1];

    if (inLineComment) {
      if (ch === "\n") inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (stringChar) {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (ch === stringChar) stringChar = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      stringChar = ch;
      continue;
    }
    if (ch === "/" && next === "/") {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === "/" && next === "*") {
      inBlockComment = true;
      i++;
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") {
      stack.push(ch);
    } else if (ch === ")" || ch === "]" || ch === "}") {
      if (stack.pop() !== closers[ch]) return false;
    }
  }

  return stack.length === 0;
}

function looksLikePython(code: string): boolean {
  return /\bdef\s+\w+\s*\(/.test(code);
}

function looksLikeCpp(code: string): boolean {
  return /[;{}]/.test(code) && /#include|\b(int|void|bool|long|auto|vector|class|struct)\b/.test(code);
}

function looksLikeJava(code: string): boolean {
  return /\bclass\s+\w+/.test(code) && /[{}]/.test(code);
}

function checkOne(label: string, code: string, looksLike: (code: string) => boolean): string | null {
  if (code.trim().length < MIN_CODE_LENGTH) return `${label} code is too short`;
  if (!looksLike(code)) return `${label} code doesn't look like valid ${label}`;
  if (!bracketsBalanced(code)) return `${label} code has unbalanced brackets`;
  if (PLACEHOLDER_PATTERN.test(code)) return `${label} code contains a placeholder or stub`;
  return null;
}

export interface StaticCheckResult {
  ok: boolean;
  reason?: string;
}

/** Fast, free, deterministic pre-filter — runs before any paid LLM judge call. */
export function staticCodeCheck(code: CodeSolutions): StaticCheckResult {
  const failures = [
    checkOne("Python", code.python, looksLikePython),
    checkOne("C++", code.cpp, looksLikeCpp),
    checkOne("Java", code.java, looksLikeJava),
  ].filter((f): f is string => f !== null);

  return failures.length === 0 ? { ok: true } : { ok: false, reason: failures.join("; ") };
}

export function hasBigO(complexity: string): boolean {
  return /O\s*\(/i.test(complexity);
}
