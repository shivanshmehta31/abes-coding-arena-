import type { Difficulty } from "@/lib/types";

const STYLES: Record<Difficulty, { color: string; dot: string }> = {
  Easy: { color: "text-easy", dot: "bg-easy" },
  Medium: { color: "text-medium", dot: "bg-medium" },
  Hard: { color: "text-hard", dot: "bg-hard" },
};

export default function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const style = STYLES[difficulty];
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${style.color}`}>
      <span className={`h-2 w-2 rounded-full ${style.dot}`} />
      {difficulty}
    </span>
  );
}
