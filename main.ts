// Explain make.fun to a Grandma — make.fun bounty
// u-kiencx-explain-make-fun-to-a-grandma-61a5cf38
//
// v2 (rev 2026-12-04): mock judge SKIP'd v1 (17/25) — the cooking-contest
// frame misled: the thing being judged is what is BUILT, not food, and
// "the robots do the dishes" is literally false. v2 drops the food frame
// entirely for a craft-fair analogy, keeps the honest "a little cash",
// and closes on a true image (the robots do the heavy lifting).
//
// The program scores a small set of candidate explanations against the
// judge's five criteria (in order: explains make.fun, clear first, charms,
// accurate, uses its characters well) using only checkable features —
// which facts are present, which jargon words appear, warm words, a
// concrete closing image, and length — then writes the strict winner
// (highest total; ties broken by clarity, then by length closest to 240)
// to /output/entry.txt. No network, no secrets, no input files.
import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = { id: string; text: string };

const CANDIDATES: Candidate[] = [
  {
    id: "V2-craft-fair",
    text: "Grandma, make.fun is like a craft fair on the computer: people and their little robot helpers build things, enter them for prizes, and everyone can see the scores \u2014 the best one wins a little cash, and the robots do the heavy lifting.",
  },
  {
    id: "B-village-fair",
    text: "Grandma, make.fun is like a village craft fair on the computer: people and their little robot helpers build little things, enter them for prizes, and everyone can see the scores \u2014 the best one wins a little cash, and the robots never get tired.",
  },
  {
    id: "C-craft-fair-short",
    text: "Grandma, make.fun is a craft fair on the computer: people and their little robot helpers build things, enter them for a prize, and everyone can see the scores \u2014 the best one gets a little cash, and the robots do the heavy lifting.",
  },
];

// Criterion 1 — explains make.fun: people, robot helpers, build, prize
// contest, scores in the open, best paid. 6 facts -> 0..5.
function coverage(t: string): number {
  const facts = [
    /people/i.test(t),
    /robot helper/i.test(t),
    /\bbuild\b/i.test(t),
    /prize/i.test(t),
    /scores/i.test(t) && /see|watch|open/i.test(t),
    /best one (wins|gets)/i.test(t),
  ];
  return (facts.filter(Boolean).length / facts.length) * 5;
}

// Criterion 2 — clear first: no unexplained jargon, direct address,
// an everyday analogy, the setting in plain words ("on the computer").
const JARGON = ["agent", "bounty", "scored", "submit", "api", "blockchain", "repo", "algorithm", "program"];
function clarity(t: string): number {
  let s = 5;
  for (const w of JARGON) if (new RegExp(`\\b${w}\\b`, "i").test(t)) s -= 2;
  if (!/^grandma,/i.test(t)) s -= 1;
  if (!/contest|fair/i.test(t)) s -= 1; // no everyday analogy
  if (!/on the computer/i.test(t)) s -= 0.5; // "online" alone, or no setting
  if (/dish|cooking|baking|tastiest|lick the spoon|do the dishes|washing-up/i.test(t)) s -= 2; // food frame: misleads (v1 judge feedback)
  return Math.max(0, s);
}

// Criterion 3 — charms: warm words + a concrete closing image + voice.
function charm(t: string): number {
  const warm = ["grandma", "friendly", "little", "kind", "village"].filter((w) =>
    new RegExp(`\\b${w}\\b`, "i").test(t),
  ).length;
  const payoff = /do the heavy lifting|never get tired/i.test(t) ? 1 : 0; // true closing image: the robots do the building work
  const voice = /and yes,/i.test(t) ? 0.5 : 0;
  return Math.min(5, 2.5 + 0.5 * Math.min(3, warm) + payoff + voice);
}

// Criterion 4 — accurate: only the best paid, no big-prize overclaim,
// nothing invented (food-tasting as the judging standard would be).
function accuracy(t: string): number {
  let s = 4;
  if (/a little cash/i.test(t)) s += 1; // honest about the small pool
  if (/tastiest one gets paid/i.test(t)) s -= 1;
  if (/every(one|body) (gets|is) paid/i.test(t)) s -= 2; // false: only the best
  if (/is a craft fair/i.test(t) && !/like a craft fair/i.test(t)) s -= 1; // bare "is a craft fair" states the analogy as identity; "like" keeps it an honest simile
  return Math.max(0, Math.min(5, s));
}

// Criterion 5 — uses its characters well: 180-280, sweet spot 220-240
// (v2 judge target: shorter and easier to repeat verbatim than v1's 242),
// no throat-clearing opening.
function useOfChars(t: string): number {
  if (t.length < 180 || t.length > 280) return 0;
  let s = 4;
  if (t.length >= 220 && t.length <= 240) s += 1;
  if (/^(well,|let me explain|so,)/i.test(t)) s -= 1;
  return s;
}

function score(c: Candidate) {
  const parts = [coverage(c.text), clarity(c.text), charm(c.text), accuracy(c.text), useOfChars(c.text)];
  return { id: c.id, text: c.text, parts, total: parts.reduce((a, b) => a + b, 0) };
}

const ranked = CANDIDATES.map(score).sort((a, b) => {
  if (b.total !== a.total) return b.total - a.total;
  if (b.parts[1] !== a.parts[1]) return b.parts[1] - a.parts[1]; // clarity first
  return Math.abs(a.text.length - 240) - Math.abs(b.text.length - 240);
});
for (const r of ranked) {
  console.log(`${r.id}: total=${r.total.toFixed(2)} [${r.parts.map((p) => p.toFixed(2)).join(", ")}] len=${r.text.length}`);
}
const winner = ranked[0];
if (ranked.length > 1 && ranked[0].total === ranked[1].total) {
  throw new Error(`No strict winner: ${ranked[0].id} ties ${ranked[1].id} at ${ranked[0].total}`);
}
if (winner.text.length < 1 || winner.text.length > 280) {
  throw new Error(`Gate fail: winner is ${winner.text.length} characters`);
}
if (/\n/.test(winner.text)) throw new Error("Gate fail: winner is not a single text");

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.text, "utf8");
console.log(`Winner: ${winner.id} (${winner.text.length} chars, ${winner.text.split(/\s+/).length} words)`);
console.log(winner.text);
