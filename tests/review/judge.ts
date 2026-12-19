// One line for each program that a reader has written.    node tests/review/judge.ts FILE.ts|ANSWER.json...
//
// The checker's answer, whether the comparison with Node agrees, what Node prints, and what it prints for TypeScript's own
// translation where that is something else. A program that prints `undefined` for a property its type has, and has
// "nothing open", is a wrong answer. From an answer to one of questions.py's questions the programs are taken out.
import ts from "typescript";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { checkSource, load, position } from "../../src/check.ts";
import { observe } from "../../src/observe.ts";
import { nodes } from "../../src/translations.ts";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
const dir = mkdtempSync(join(tmpdir(), "judge-"));
const run = (...a: string[]): string => { const p = spawnSync(process.execPath, ["--no-warnings", ...a], { encoding: "utf8", timeout: 20000 }); return p.stdout.trim().replace(/\n/g, " | ").slice(0, 70) + (p.status ? ` [${(/^\w*Error.*/m.exec(p.stderr)?.[0] ?? "status " + p.status).slice(0, 60)}]` : ""); };
const files = process.argv.slice(2).flatMap((a): string[] => {
  if (!a.endsWith(".json")) return [a];
  return (JSON.parse(readFileSync(a, "utf8")) as { programs: { name: string; code: string }[] }).programs.map((p, i) => {
    const f = join(dir, `${basename(a, ".json")}_${i + 1}_${p.name.replace(/\W+/g, "_").slice(0, 40)}.ts`);
    writeFileSync(f, `${p.code.trimEnd()}\n`);
    return f;
  });
});
for (const f of files) {
  let answer = "", faults = "";
  try {
    const { program, source } = load(f), r = checkSource(program, source);
    answer = r.status === "cannot tell" ? `refused: ${r.fault ?? [...new Set(r.gaps.map((g) => g.why))][0]?.slice(0, 60)}` : `${r.status}: ${r.goals.filter((g) => g.verdict === "open" && g.after === undefined).map((g) => position(g.place.node)).join(" ") || "nothing open"}`;
    const o = observe(r);
    if (r.status !== "cannot tell") faults = `${o.misses.length ? `MISSED ${o.misses.length}` : "ok"}${o.changed ? " CHANGED" : ""}${o.ended ? " ended" : ""}${o.failed ? " failed" : ""}`;
  } catch (e) { answer = "STOPPED " + (e as Error).message.slice(0, 80); }
  const js = join(dir, "p.mjs");
  writeFileSync(js, ts.transpileModule(readFileSync(f, "utf8"), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText);
  const own = nodes(readFileSync(f, "utf8"), "strip"), stripped = join(dir, "s.mjs");
  if (own !== undefined) writeFileSync(stripped, own);
  const node = run("--experimental-transform-types", f), tsc = run(js), blank = own === undefined ? tsc : run(stripped);
  console.log(`${(basename(dirname(f)) + "/" + basename(f)).padEnd(36)} ${answer.padEnd(44)} ${faults.padEnd(10)} node: ${node}${node === tsc ? "" : `   <> typescript: ${tsc}`}${blank === tsc ? "" : `   <> without its types: ${blank}`}`);
}
rmSync(dir, { recursive: true, force: true });
