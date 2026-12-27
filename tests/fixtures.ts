// Ordinary programs, many of them: how many the checker can answer for, and whether an answer is ever wrong.
//
//     node tests/fixtures.ts [--first] DIR|FILE...        (garnet's: ~/dev/garnet/tests/conformance/exhaustive/*)
//
// A program it answers for runs under Node with its values recorded. A value that the accepted certificate does not have
// is a wrong answer, and the only thing here that fails.
import { readdirSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { checkSource, load } from "../src/check.ts";
import { observe } from "../src/observe.ts";
import { keeper } from "./kept.ts";
import { shared } from "./share.ts";

const files = process.argv.slice(2).filter((p) => p !== "--first").flatMap((p) => (statSync(p).isDirectory() ? readdirSync(p).filter((f) => f.endsWith(".ts")).sort().map((f) => join(p, f)) : [p]));
const count = { proved: 0, open: 0, "in part": 0, "cannot tell": 0, wrong: 0, "did not run": 0, "stopped the checker": 0, "changed by recording": 0, "otherwise in Node": 0 };
const why = new Map<string, number>(), faults: string[] = [];
let goals = 0, proved = 0, values = 0;
interface Made { is?: keyof typeof count; also?: (keyof typeof count)[]; says: string[]; why?: string[]; fault?: string; goals?: number; proved?: number; values?: number }
await shared(files.length, (k): Made => {
  const f = files[k]!, name = `${basename(dirname(f))}/${basename(f)}`;
  try {
    const { program, source } = load(f), r = checkSource(program, source, Infinity, { first: process.argv.includes("--first") }), fault = r.fault === undefined ? {} : { fault: `${name}: ${r.fault}` };
    if (r.status === "cannot tell") return { is: "cannot tell", says: [], ...fault, why: [...new Set(r.gaps.map((g) => g.why.replace(/(of|the function|the class|an instance of) [A-Z][A-Za-z0-9_$]*\b/g, "$1 ...")))] };
    const o = observe(r, undefined, keeper), all = { ...fault, goals: r.goals.length, proved: r.goals.filter((g) => g.verdict !== "open").length, values: o.values };
    if (o.failed) return { ...all, is: "did not run", says: [`did not run  ${name}: ${o.failed.slice(0, 110)}`] };
    if (o.misses.length) return { ...all, is: "wrong", says: o.misses.slice(0, 3).map((m) => `WRONG  ${name} ${m.at}  ${m.where} was ${m.seen}`) };
    return { ...all, is: r.status, also: [...(o.changed ? ["changed by recording" as const] : []), ...(o.otherwise ? ["otherwise in Node" as const] : [])], says: [
      ...(o.changed ? [`changed  ${name}`] : []), ...(o.otherwise ? [`otherwise in Node's own translation  ${name}`] : []),
      ...(r.status === "open" ? [`open   ${name}: ${r.goals.filter((g) => g.verdict === "open" && g.after === undefined).map((g) => `${g.place.kind} ${g.place.name} can be ${g.strays.map((s) => s.name).join(", ")}`).join("; ").slice(0, 150)}`] : [])] };
  } catch (e) { return { is: "stopped the checker", says: [`stopped  ${name}: ${(e as Error).message.split("\n")[0]!.slice(0, 120)}`] }; }
}, (m) => {
  for (const c of [m.is, ...(m.also ?? [])]) if (c) count[c]++;
  for (const s of m.says) console.log(s);
  for (const w of m.why ?? []) why.set(w, (why.get(w) ?? 0) + 1);
  if (m.fault) faults.push(m.fault);
  goals += m.goals ?? 0; proved += m.proved ?? 0; values += m.values ?? 0;
});
for (const f of faults) console.log(`FAULT  ${f}`);
console.log(`\n${files.length} programs: ${Object.entries(count).map(([k, n]) => `${k} ${n}`).join(", ")}; ${goals} goals answered, ${proved} proved; ${values} values seen under Node`);
console.log("no rule for, by how many programs meet it:");
for (const [w, n] of [...why].sort((a, b) => b[1] - a[1]).slice(0, 45)) console.log(`${String(n).padStart(5)}  ${w}`);
process.exitCode = count.wrong || faults.length ? 1 : 0;
