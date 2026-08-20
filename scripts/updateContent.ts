import { writeFile } from "fs/promises";
import path from "path";
import { fetchRawContent, enrichContentWithAI } from "../lib/buildContent";

const OUTPUT_PATH = path.join(process.cwd(), "content", "content.json");

async function main() {
  console.log("[updateContent] Fetching live LeetCode + CodeChef data...");
  const raw = await fetchRawContent();
  const content = await enrichContentWithAI(raw);

  await writeFile(OUTPUT_PATH, JSON.stringify(content, null, 2) + "\n", "utf-8");

  console.log(`[updateContent] Wrote ${OUTPUT_PATH}`);
  console.log(`[updateContent]   Daily problem: ${content.leetcode.dailyProblem?.title ?? "unavailable"}`);
  console.log(`[updateContent]   LeetCode contests: ${content.leetcode.contests.length}`);
  console.log(`[updateContent]   CodeChef contests: ${content.codechef.contests.length}`);
  console.log(`[updateContent]   Editorials: ${content.solutions.length}`);
}

main().catch((err) => {
  console.error("[updateContent] Failed:", err);
  process.exit(1);
});
