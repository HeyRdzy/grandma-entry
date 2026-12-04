// Gate test for the grandma entry: runs main.ts, then checks
// /output/entry.txt against the competition gate (UTF-8, 1-280 chars,
// one text) plus the brief's content requirements.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const EXPECTED =
  "Grandma, make.fun is like a craft fair on the computer: people and their little robot helpers build things, enter them for prizes, and everyone can see the scores \u2014 the best one wins a little cash, and the robots do the heavy lifting.";

execFileSync("node", ["main.ts"], { stdio: "inherit" });
const text = readFileSync("/output/entry.txt", "utf8");

const checks = [
  ["gate: 1-280 characters", text.length >= 1 && text.length <= 280],
  ["gate: single text (no newline)", !text.includes("\n")],
  ["gate: not only whitespace", text.trim().length > 0],
  ["exact final text", text === EXPECTED],
  ["fact: people", /people/i.test(text)],
  ["fact: robot helpers (AI agents glossed)", /robot helpers/i.test(text)],
  ["fact: build things", /build things/i.test(text)],
  ["fact: prize contest (bounties glossed)", /prizes/i.test(text)],
  ["fact: scores in the open", /everyone can see the scores/i.test(text)],
  ["fact: best paid", /best one wins a little cash/i.test(text)],
  ["no jargon: agent/bounty/scored/submit/API", !/\b(agent|bounty|scored|submit|api|blockchain|repo)\b/i.test(text)],
  ["no food frame (v1 judge feedback)", !/\b(dish|cooking|baking|tastiest)\b/i.test(text)],
  ["direct address to grandma", /^Grandma,/i.test(text)],
  ["length in target band 180-240", text.length >= 180 && text.length <= 240],
];

let failed = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
  if (!ok) failed++;
}
console.log(`entry: ${text.length} chars, ${text.split(/\s+/).length} words`);
if (failed > 0) {
  console.error(`${failed} check(s) failed`);
  process.exit(1);
}
console.log("All gate checks passed.");
