// Ordinary programs, many of them: how many the checker can answer for, and whether an answer is ever wrong.
//
//     node tests/fixtures.ts DIR|FILE...        (garnet's: ~/dev/garnet/tests/conformance/exhaustive/*)
//
// A program it answers for runs under Node with its values recorded. A value that the accepted certificate does not have
// is a wrong answer, and the only thing here that fails.
import { readdirSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { checkSource, load } from "../src/check.ts";
import { observe } from "../src/observe.ts";

const files = process.argv.slice(2).flatMap((p) => (statSync(p).isDirectory() ? readdirSync(p).filter((f) => f.endsWith(".ts")).sort().map((f) => join(p, f)) : [p]));
const count = { proved: 0, open: 0, "cannot tell": 0, wrong: 0, "did not run": 0, "stopped the checker": 0, "changed by recording": 0, "otherwise in Node": 0 };
const why = new Map<string, number>(), faults: string[] = [];
let goals = 0, proved = 0, values = 0;
for (const f of files) {
  const name = `${basename(dirname(f))}/${basename(f)}`;
  try {
    const { program, source } = load(f);
    const r = checkSource(program, source);
    if (r.fault) faults.push(`${name}: ${r.fault}`);
    if (r.status === "cannot tell") {
      count["cannot tell"]++;
      for (const w of new Set(r.gaps.map((g) => g.why.replace(/(of|the function|the class|an instance of) [A-Z][A-Za-z0-9_$]*\b/g, "$1 ...")))) why.set(w, (why.get(w) ?? 0) + 1);
      continue;
    }
    goals += r.goals.length;
    proved += r.goals.filter((g) => g.verdict !== "open").length;
    const o = observe(r);
    values += o.values;
    if (o.failed) { count["did not run"]++; console.log(`did not run  ${name}: ${o.failed.slice(0, 110)}`); continue; }
    if (o.misses.length) { count.wrong++; for (const m of o.misses.slice(0, 3)) console.log(`WRONG  ${name} ${m.at}  ${m.where} was ${m.seen}`); continue; }
    if (o.changed) { count["changed by recording"]++; console.log(`changed  ${name}`); }
    if (o.otherwise) { count["otherwise in Node"]++; console.log(`otherwise in Node's own translation  ${name}`); }
    count[r.status]++;
    if (r.status === "open") console.log(`open   ${name}: ${r.goals.filter((g) => g.verdict === "open" && g.after === undefined).map((g) => `${g.place.kind} ${g.place.name} can be ${g.strays.map((s) => s.name).join(", ")}`).join("; ").slice(0, 150)}`);
  } catch (e) {
    count["stopped the checker"]++;
    console.log(`stopped  ${name}: ${(e as Error).message.split("\n")[0]!.slice(0, 120)}`);
  }
}
for (const f of faults) console.log(`FAULT  ${f}`);
console.log(`\n${files.length} programs: ${Object.entries(count).map(([k, n]) => `${k} ${n}`).join(", ")}; ${goals} goals answered, ${proved} proved; ${values} values seen under Node`);
console.log("no rule for, by how many programs meet it:");
for (const [w, n] of [...why].sort((a, b) => b[1] - a[1]).slice(0, 45)) console.log(`${String(n).padStart(5)}  ${w}`);
process.exitCode = count.wrong || faults.length ? 1 : 0;
