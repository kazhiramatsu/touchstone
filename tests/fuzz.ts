// Random programs, to find one that the checker answers wrongly.    node tests/fuzz.ts [COUNT] [SEED]
//
// The programs are JavaScript that runs, with casts and annotations put on at random: no type in them means anything.
// What is looked for is a value under Node that an accepted certificate does not have, and a place whose type was wrong
// under Node and that is not reported (tests/lies.ts). Such a program is cut down and printed. What the checker has no
// rule for is kept out of the grammar, so that most programs are answered for.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkSource, load, position } from "../src/check.ts";
import { observe } from "../src/observe.ts";
import { causes, json, report } from "../src/report.ts";
import { lies, silent } from "./lies.ts";
import { Maker, Random } from "./programs.ts";

const dir = mkdtempSync(join(tmpdir(), "touchstone-fuzz-"));
type Verdict = { kind: string; detail: string };
function judge(text: string): Verdict {
  const file = join(dir, "program.ts");
  writeFileSync(file, text);
  try {
    const { program, source } = load(file);
    if ((source as unknown as { parseDiagnostics: unknown[] }).parseDiagnostics.length) return { kind: "does not parse", detail: "" };
    const r = checkSource(program, source);
    if (r.fault) return { kind: "fault", detail: r.fault };
    const told = causes(r).flatMap((c) => [c.goal, ...c.rest]), open = r.goals.filter((g) => g.verdict === "open");
    if (report(file, r).length + JSON.stringify(json(file, r)).length === 0 || new Set(told).size !== open.length || told.length !== open.length || open.some((g) => !g.strays.length)) return { kind: "LOST", detail: `of ${open.length} open goals ${new Set(told).size} are told` };
    if (r.status === "cannot tell") return { kind: "cannot tell", detail: r.gaps.map((g) => g.why).join("; ") };
    const o = observe(r, 10_000);
    if (o.failed) return { kind: "did not run", detail: o.failed };
    if (o.misses.length) return { kind: "WRONG", detail: o.misses.map((m) => `${m.at} ${m.where} was ${m.seen}`).join("; ") };
    if (o.otherwise) return { kind: "OTHERWISE", detail: "Node's own translation does something else" };
    if (o.changed) return { kind: "changed", detail: "with its values recorded it prints something else" };
    const quiet = silent(r, lies(program, source).lies, program).filter((l) => !l.others);
    // (and with a test in the place of each cast)
    const t = checkSource(program, source, Infinity, { tested: true }), shown = t.status === "cannot tell" ? undefined : observe(t, 10_000);
    if (t.fault || t.status === "cannot tell") return { kind: "TESTED", detail: t.fault ?? t.gaps.map((g) => g.why).join("; ") };
    if (shown?.misses.length || shown?.failed) return { kind: "TESTED", detail: shown.failed ?? shown.misses.map((m) => `${m.at} ${m.where} was ${m.seen}`).join("; ") };
    // (and until something goes wrong)
    const f = checkSource(program, source, Infinity, { first: true }), until = f.status === "cannot tell" ? undefined : observe(f, 10_000);
    if (!until || until.misses.length || until.failed) return { kind: "FIRST", detail: until ? until.failed ?? until.misses.map((m) => `${m.at} ${m.where} was ${m.seen}`).join("; ") : f.fault ?? f.gaps.map((g) => g.why).join("; ") };
    if (quiet.length) return { kind: "SILENT", detail: quiet.map((l) => `${position(l.node)} ${l.kind} \`${l.text}\` was ${l.seen}`).join("; ") };
    return { kind: r.status, detail: "" };
  } catch (e) { return { kind: "stopped", detail: (e as Error).stack?.split("\n").slice(0, 3).join(" ") ?? "" }; }
}
/** Drops what is not needed for the wrong answer: lines, then statements and balanced parts. (Of a program that takes seconds what it has after some minutes.) */
function reduce(text: string, kind: string): string {
  let best = text, changed = true;
  const till = Date.now() + 300_000, still = (t: string): boolean => Date.now() < till && judge(t).kind === kind;
  while (changed) {
    changed = false;
    const lines = best.split("\n");
    for (let i = lines.length - 1; i >= 0; i--) { const t = lines.filter((_, j) => j !== i).join("\n"); if (still(t)) { best = t; lines.splice(i, 1); changed = true; } }
    for (const re of [/\{[^{}]*\}/g, /\([^()]*\)/g, /[^;{}]+;/g, / as \w+(\[\])?/g, /: \w+(\[\])?( \| undefined)?/g]) {
      for (const m of [...best.matchAll(re)].reverse()) for (const by of re.source.startsWith("\\{") ? ["{ }", ""] : re.source.startsWith("\\(") ? ["()", "(0)"] : [""]) {
        const t = best.slice(0, m.index) + by + best.slice(m.index + m[0].length);
        if (t.length < best.length && still(t)) { best = t; changed = true; break; }
      }
    }
  }
  return best;
}

const count = Number(process.argv[2] ?? 200), first = Number(process.argv[3] ?? 1);
const tally = new Map<string, number>(), reasons = new Map<string, number>();
let bad = 0;
for (let seed = first; seed < first + count; seed++) {
  const text = new Maker(new Random(seed)).program();
  const v = judge(text);
  tally.set(v.kind, (tally.get(v.kind) ?? 0) + 1);
  if (v.kind === "cannot tell") for (const w of new Set(v.detail.split("; ").map((x) => x.replace(/[CgG]\d+/g, "_")))) reasons.set(w, (reasons.get(w) ?? 0) + 1);
  if (["WRONG", "SILENT", "LOST", "OTHERWISE", "TESTED", "FIRST", "fault", "stopped", "changed"].includes(v.kind)) {
    bad++;
    console.log(`\nseed ${seed}: ${v.kind}: ${v.detail.slice(0, 1000)}`);
    const small = reduce(text, v.kind);
    console.log(`\nseed ${seed}: ${v.kind}: ${judge(small).detail}\n${small}\n`);
    if (bad >= 5) break;
  }
}
rmSync(dir, { recursive: true, force: true });
console.log([...tally].map(([k, n]) => `${k} ${n}`).join(", "));
if (reasons.size) console.log("no rule for:", [...reasons].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, n]) => `${n} ${k}`).join("; "));
process.exitCode = bad ? 1 : 0;
