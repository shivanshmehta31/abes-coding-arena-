"use client";

import { useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import type { CodeSolutions } from "@/lib/types";

const LANGUAGES: { key: keyof CodeSolutions; label: string; prism: string }[] = [
  { key: "python", label: "Python", prism: "python" },
  { key: "cpp", label: "C++", prism: "cpp" },
  { key: "java", label: "Java", prism: "java" },
];

export default function CodeBlock({ code }: { code: CodeSolutions }) {
  const [active, setActive] = useState<keyof CodeSolutions>("python");
  const [copied, setCopied] = useState(false);

  const activeLang = LANGUAGES.find((l) => l.key === active)!;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code[active]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable, ignore
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="flex items-center justify-between border-b border-border bg-surface-2 px-2 py-1.5">
        <div className="flex gap-1 overflow-x-auto">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.key}
              type="button"
              onClick={() => setActive(lang.key)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                active === lang.key ? "gradient-bg text-white" : "text-muted hover:text-foreground"
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <div className="max-h-96 overflow-auto text-sm">
        <SyntaxHighlighter
          language={activeLang.prism}
          style={oneDark}
          customStyle={{ margin: 0, borderRadius: 0, padding: "1rem", background: "#0d1117" }}
          wrapLongLines
        >
          {code[active]}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
