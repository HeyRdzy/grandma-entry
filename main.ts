// Explain make.fun to a Grandma — make.fun bounty
// u-kiencx-explain-make-fun-to-a-grandma-61a5cf38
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
    id: "A-cooking-contest",
    text: "Grandma, make.fun is a friendly cooking contest on the computer: people and their little robot helpers build things, enter them for prizes, and everyone can see the scores \u2014 the best dish wins a little cash, and yes, the robots do the dishes.",
  },
  {
    id: "D-kind-place",
    text: "Grandma, make.fun is a kind place online where people and their little robot helpers build little things, enter them in prize contests, and everyone can watch the scores \u2014 the best one gets paid, and the robots even do the washing-up.",
  },
  {
    id: "F-craft-fair",
    text: "Grandma, make.fun is like a craft fair on the computer: people and their robot helpers build things, enter them in a contest for a prize, and all the scores are out in the open \u2014 the best one gets paid, and the robots stay behind to sweep up.",
  },
  {
    id: "G-village-fair",
    text: "Grandma, make.fun is like a village craft fair online: people and their little robot helpers build little things, enter them for a prize, and everyone can see the scores \u2014 the best one gets paid, and the robots sweep the floor afterwards.",
  },
  {
    id: "H-baking",
    text: "Grandma, make.fun is like a baking contest: people and their robot helpers bake up little inventions, enter them to win a prize, and everyone watches the scores \u2014 the tastiest one gets paid, and the robots lick the spoon.",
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
    /best (dish|one) (wins|gets paid)/i.test(t),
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
  if (/bake up little inventions|tastiest one/i.test(t)) s -= 1; // mixed metaphor
  return Math.max(0, s);
}

// Criterion 3 — charms: warm words + a concrete closing image + voice.
function charm(t: string): number {
  const warm = ["grandma", "friendly", "little", "kind", "village"].filter((w) =>
    new RegExp(`\\b${w}\\b`, "i").test(t),
  ).length;
  const payoff = /do the dishes|do the washing-up|sweep (up|the floor)|lick the spoon/i.test(t) ? 1 : 0;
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
  return Math.max(0, Math.min(5, s));
}

// Criterion 5 — uses its characters well: 200-280, sweet spot 230-250,
// no throat-clearing opening.
function useOfChars(t: string): number {
  if (t.length < 200 || t.length > 280) return 0;
  let s = 4;
  if (t.length >= 230 && t.length <= 250) s += 1;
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
