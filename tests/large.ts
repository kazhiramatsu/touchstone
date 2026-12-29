// How much of a large program is proved? tsc-ts is the compiler of TypeScript in TypeScript, of 180,000 lines.
//
//    node tests/large.ts DIR [net]    (DIR holds the branch `touchstone` of https://github.com/kazhiramatsu/tsc-ts, as checks.yml has it)
//
// It says how many goals have which answer, and of which types those are that are proved in part, and of how many functions every call keeps
// to the types of their parameters. What it had to say of that version is written in large.json: with less that is proved, more that is
// open or fewer such functions, it fails. With `net` it is large.net.json: there try.yml has put one `fetch` into the program, for what is known of the
// library's classes is to cost a program that uses them nothing elsewhere. (That branch says more to the checker than tsc-ts
// itself, in which for all its types so much comes together that there is no answer.)
import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { calls } from "../src/calls.ts";
import { check, equipping, position, type GoalResult } from "../src/check.ts";
import { premises } from "../src/premises.ts";
import { asked, callsOf, causes, report } from "../src/report.ts";

const [root, net] = process.argv.slice(2);
if (root === undefined || (net !== undefined && net !== "net")) { console.error("node tests/large.ts DIR [net]"); process.exit(2); }
// (its own main module begins threads, which are programs of their own: this one does without)
const entry = join(root, "packages/tsc-ts/src/main.single.ts");

const begin = performance.now(), r = check(entry, Infinity, { tested: true });
console.log(`${Math.round((performance.now() - begin) / 1000)} s, ${Math.round(process.resourceUsage().maxRSS / 1024)} MB`);
if (r.status === "cannot tell") { console.log(report(entry, r)); process.exit(1); }

// (what the lowering has had to take into account makes every answer worse)
const { meets, puts, equips, owns, strays, marked } = r.lowered;
console.log(`taken into account: ${Object.entries({ meets, puts, equips, owns, strays, marked }).flatMap(([k, v]) => (v ? [k] : [])).join(", ")}`);
for (const { f, n } of equipping(r.lowered.program, r.proof).slice(0, 12)) console.log(`  put on something from outside: ${position(r.lowered.at[f]![n]!)}`);

const VERDICTS: GoalResult["verdict"][] = ["proved", "in part", "open", "tested", "throws", "unreached"];
const counts = Object.fromEntries(VERDICTS.map((v) => [v, r.goals.filter((g) => g.verdict === v).length]));
const types = new Map<string, number>();
for (const { verdict, place } of r.goals) if (verdict === "in part") { const t = r.lowered.typeNames.get(place.goal!) ?? "?"; types.set(t, (types.get(t) ?? 0) + 1); }
console.log("proved in part, by type:");
for (const [t, n] of [...types].sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(`${String(n).padStart(7)}  ${t.slice(0, 100)}`);

const before = JSON.parse(readFileSync(new URL(net ? "large.net.json" : "large.json", import.meta.url), "utf8")) as Record<string, number>;
console.log(`${r.goals.length} goals`);
for (const v of VERDICTS) console.log(`${String(counts[v]).padStart(7)}  ${v}${before[v] === undefined ? "" : `  (${before[v]} before)`}`);
const kinds = new Map<string, number>();
for (const { verdict, place: { kind } } of r.goals) if (verdict === "tested") kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
console.log(`to be tested: ${[...kinds].map(([k, n]) => `${n} ${k}`).join(", ")}`);
// (and what it is that has no value there: of which of them there are most)
const asks = new Map<string, number>();
for (const { verdict, place: { kind, node } } of r.goals) if (verdict === "tested" && kind === "nonnull") {
  let e: ts.Node = node;
  while (ts.isParenthesizedExpression(e) || ts.isNonNullExpression(e)) e = e.expression;
  const of = ts.isCallExpression(e) ? e.expression : e, name = ts.isPropertyAccessExpression(of) ? `.${of.name.text}` : ts.isElementAccessExpression(of) ? "[...]" : ts.isIdentifier(of) && of !== e ? of.text : "a variable", k = of === e ? name : `${name}()`;
  asks.set(k, (asks.get(k) ?? 0) + 1);
}
console.log(`x! of: ${[...asks].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, n]) => `${n} ${k}`).join(", ")}`);
const from = performance.now(), functions = premises(r), kept = (v: string): number => functions.filter((f) => f.verdict === v).length, others = functions.filter((f) => f.verdict === "open");
console.log(`${functions.length} functions, whose types all calls keep to in ${kept("holds")}, and not in ${kept("open")}; ${kept("unreached")} are never called  (${Math.round((performance.now() - from) / 1000)} s, ${Math.round(process.resourceUsage().maxRSS / 1024)} MB)`);
const broken = new Map<string, number>();
for (const f of others) for (const b of new Set(f.calls.flatMap((c) => c.breaks.map((b) => `${b.asks}: ${b.hands[0] ? `${b.hands[0].unclear ? "perhaps not " : ""}${b.hands[0].value}` : "?"}`)))) broken.set(b, (broken.get(b) ?? 0) + 1);
for (const [t, n] of [...broken].sort((a, b) => b[1] - a[1]).slice(0, 60)) console.log(`${String(n).padStart(7)}  ${t.slice(0, 200)}`);
for (const f of others.slice(0, 40)) console.log(`  ${f.name} ${f.at}: ${f.calls.filter((c) => c.keeps).length} of ${f.calls.length} calls`);
const then = performance.now(), all = calls(r), length = JSON.stringify(callsOf(entry, r, all)).length, never = all.functions.filter((f) => !f.calls.length && !f.outside).length;
console.log(`called from ${all.functions.reduce((n, f) => n + f.calls.length, 0)} places, ${all.functions.filter((f) => f.outside).length} functions perhaps from outside as well, ${never} never; at ${all.unknown.length} places something is called of which nothing is known  (${length} characters, ${Math.round((performance.now() - then) / 1000)} s, ${Math.round(process.resourceUsage().maxRSS / 1024)} MB)`);
for (const f of [...all.functions].sort((a, b) => b.calls.length - a.calls.length).slice(0, 12)) console.log(`${String(f.calls.length).padStart(7)}  ${f.name} ${position(f.named)}`);
console.log(JSON.stringify({ ...counts, holds: kept("holds") }));
// (two ways to ask the same)
if (never !== kept("unreached")) { console.log(`${never} functions have no place that calls them, but ${kept("unreached")} are never called`); process.exit(1); }
if (kept("holds") < (before.holds ?? 0) || counts.proved! < (before.proved ?? 0) || counts.open! > (before.open ?? Infinity)) {
  // (where to look: what most of the others are open because of)
  console.log("open because of:");
  for (const { goal, rest } of causes(r).slice(0, 60)) {
    console.log(`${String(rest.length + 1).padStart(7)}  ${position(goal.place.node)}  ${asked(r, goal.place.goal!).slice(0, 80)}`);
    for (const s of goal.strays.slice(0, 2)) console.log(`           ${s.name}, ${s.route.slice(-3).map((x) => `${x.what} ${position(x.node)}`).join(", ")}`.slice(0, 400));
  }
  process.exit(1);
}
