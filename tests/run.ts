// The tests.    node tests/run.ts [--write] [--first]        (--first: stop at the first failure)
//
// tests/open     programs whose types say something else than what stands there (garnet's open cases, and what was found
//                since): each is reported as tests/open/expected.txt has it. --write writes that file anew.
// tests/closed   the same programs mended: every goal is proved.
// tests/rules    one program for each thing the rules say, all goals proved or open as their first line says.
// tests/refused  programs with something there is no rule for, at the places their first line says. Each refusal that is
//                written in the lowering has to be met by one of them: one that is lost makes what it stood for invisible.
//
// Every program but the refused also runs under Node: nothing may show there that the certificate does not have, and no
// type may be wrong there without a word (lies.ts). The kernel's reader is held to what it was sent, and a certificate that
// is not finished has to be refused.
//
// The kernel's tables are held to Node: that they have every name (a member of an array that the table does not know would
// be read as undefined), and what comes of each with every sort of value (tables.ts). At the end the command itself: what
// it prints, and the exit status.
import ts from "typescript";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkSource, load, position, type Result } from "../src/check.ts";
import { observe } from "../src/observe.ts";
import { causes, json, report } from "../src/report.ts";
import * as tables from "../src/tables.ts";
import { lies, silent } from "./lies.ts";
import { answer } from "./tables.ts";

process.env["TOUCHSTONE_ECHO"] = "1";
const here = (p: string): string => fileURLToPath(new URL(p, import.meta.url));
const programs = (d: string): string[] => (existsSync(here(d)) ? readdirSync(here(d)).filter((f) => f.endsWith(".ts")).sort() : []);
let failed = 0, passed = 0;
const fail = (name: string, what: string): void => { failed++; console.log(`FAIL  ${name}: ${what}`); if (process.argv.includes("--first")) process.exit(1); };

function told(r: Result): string[] {
  if (r.status === "cannot tell") return [`cannot tell: ${r.fault ?? r.gaps.map((g) => `${position(g.node)} ${g.why}`).join("; ")}`];
  return r.goals.filter((g) => g.verdict === "open").map((g) => `${position(g.place.node)} ${g.place.kind} ${g.place.name}: ${g.strays.map((s) => s.name).join(", ")}${g.after === undefined ? "" : " (a consequence)"}`);
}
function check(name: string): Result & { program: ts.Program } {
  const { program, source } = load(here(name)), r = checkSource(program, source);
  // a round of the search less than it takes, and the kernel has to see it
  if (r.status !== "cannot tell" && r.proof.rounds > 2 && checkSource(program, source, r.proof.rounds - 2).fault === undefined) fail(name, "a certificate that is not finished is accepted");
  // every open goal is told, and the way of every value that stands wrong from where it was made
  const told = causes(r).flatMap((c) => [c.goal, ...c.rest]), open = r.goals.filter((g) => g.verdict === "open");
  if (told.length !== open.length || new Set(told).size !== open.length) fail(name, `of ${open.length} open goals ${new Set(told).size} are told`);
  for (const g of open) if (!g.strays.length || g.strays.some((s) => s.route[0]?.what !== "made")) fail(name, `the open goal at ${position(g.place.node)} does not say what can stand there, or how it came`);
  report(name, r); json(name, r);
  return { ...r, program };
}
function underNode(name: string, r: Result & { program: ts.Program }): boolean {
  const o = observe(r), quiet = silent(r, lies(r.program, r.file).lies, r.program).filter((l) => !l.others);
  if (o.failed) { fail(name, `it does not run: ${o.failed}`); return false; }
  for (const m of o.misses.slice(0, 5)) fail(name, `under Node ${m.where} (${m.at}) was ${m.seen}, which the certificate does not have`);
  if (o.changed) fail(name, "with its values recorded it does something else");
  if (o.ended) fail(name, `it ends early: ${o.ended}`);
  // (some programs show a difference that the answer allows for, and say so)
  const otherwise = o.otherwise !== r.file.text.includes("\n// Node's own translation does otherwise:");
  if (otherwise) fail(name, o.otherwise ? "Node's own translation does something else" : "Node's own translation does the same after all");
  for (const l of quiet) fail(name, `under Node the ${l.kind} at ${position(l.node)} was ${l.seen}, and nothing is said of it`);
  return o.misses.length === 0 && !o.changed && !o.ended && !otherwise && quiet.length === 0;
}

const expected = here("open/expected.txt"), lines: string[] = [];
const want = new Map<string, string[]>();
if (existsSync(expected)) for (const block of readFileSync(expected, "utf8").split(/\n\n+/)) { const [name, ...rest] = block.trim().split("\n"); if (name) want.set(name, rest.map((l) => l.trim())); }
for (const f of programs("open")) {
  const name = `open/${f}`, r = check(name), got = told(r);
  lines.push(`${f}\n${got.map((l) => `  ${l}`).join("\n")}\n`);
  const ran = underNode(name, r);
  if (r.status !== "open") fail(name, `${r.status}, not open: ${got[0] ?? ""}`);
  else if (!process.argv.includes("--write") && JSON.stringify(got) !== JSON.stringify(want.get(f) ?? [])) fail(name, `reported otherwise than expected:\n        ${got.join("\n        ")}`);
  else if (ran) passed++;
}
if (process.argv.includes("--write")) writeFileSync(expected, lines.join("\n"));

for (const d of ["closed", "rules"]) for (const f of programs(d)) {
  const name = `${d}/${f}`, r = check(name);
  // (a test of the rules says on its first line what is open: `// open: 12:3, 14:1`; nothing said, nothing open)
  const says = d === "rules" ? /^\/\/ open: (.*)/.exec(readFileSync(here(name), "utf8"))?.[1]?.split(", ") ?? [] : [];
  const open = r.goals.filter((g) => g.verdict === "open").map((g) => position(g.place.node));
  const ran = underNode(name, r);
  if (r.status === "cannot tell") fail(name, told(r)[0]!);
  else if (JSON.stringify(open) !== JSON.stringify(says)) fail(name, `open at ${open.join(", ") || "nothing"}, expected ${says.join(", ") || "nothing"}`);
  else if (ran) passed++;
}
const met = new Set<string>();
for (const f of programs("refused")) {
  const name = `refused/${f}`, r = check(name), says = /^\/\/ no rule: (.*)/.exec(readFileSync(here(name), "utf8"))?.[1];
  for (const g of r.gaps) met.add(g.why);
  const at = [...new Set(r.gaps.map((g) => position(g.node)))].sort((a, b) => a.localeCompare(b, "en", { numeric: true })).join(", ");
  if (r.status !== "cannot tell" || r.fault) fail(name, `${r.fault ?? r.status}, not refused`);
  else if (at !== says) fail(name, `no rule at ${r.gaps.map((g) => `${position(g.node)} (${g.why})`).join(", ")}; expected ${says ?? "its first line to say where"}`);
  else passed++;
}
{
  // what the lowering says when it refuses, as patterns: its calls of `refuse`, and the instructions it writes itself
  const file = ts.createSourceFile("lower.ts", readFileSync(here("../src/lower.ts"), "utf8"), ts.ScriptTarget.ES2022, true), patterns = new Map<string, number>();
  const plain = (t: string): string => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const says = (e: ts.Expression): string[] => (ts.isStringLiteralLike(e) ? [plain(e.text)] : ts.isConditionalExpression(e) ? [...says(e.whenTrue), ...says(e.whenFalse)]
    : ts.isTemplateExpression(e) ? [plain(e.head.text) + e.templateSpans.map((t) => `.*${plain(t.literal.text)}`).join("")] : []);
  const walk = (n: ts.Node): void => {
    const what = ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === "refuse" ? n.arguments[1]
      : ts.isArrayLiteralExpression(n) && n.elements[0] && ts.isStringLiteral(n.elements[0]) && n.elements[0].text === "norule" ? n.elements[1] : undefined;
    if (what) for (const t of says(what)) patterns.set(t, file.getLineAndCharacterOfPosition(n.getStart()).line + 1);
    ts.forEachChild(n, walk);
  };
  walk(file);
  // two nets under cases that are all written out: no program reaches them, and whoever adds a case too few will
  for (const t of [".*, which is no variable", "the operator .*"]) if (!patterns.delete(t)) fail("refused", `src/lower.ts no longer says ${t}`);
  const before = failed;
  if (patterns.size < 40) fail("refused", `only ${patterns.size} refusals are found in src/lower.ts`);
  for (const [t, line] of patterns) if (![...met].some((m) => new RegExp(`^${t}$`, "s").test(m))) fail("refused", `no program meets the refusal of src/lower.ts:${line}: ${t}`);
  if (failed === before) passed++;
}
{
  const lean = readFileSync(here("../kernel/Touchstone/Tables.lean"), "utf8");
  const listed = (name: string): Set<string> => new Set([...(new RegExp(`def ${name} : List Key :=\\s*([^\\]]*)\\]`).exec(lean)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]!));
  const own = (...os: object[]): string[] => os.flatMap((o) => Object.getOwnPropertyNames(o));
  const object = listed("objectMembers");
  const of: [string, Set<string>, string[]][] = [
    ["objectMembers", tables.objectMembers, own(Object.prototype)],
    ["primMembers", tables.primMembers, own(String.prototype, Number.prototype, Boolean.prototype, Symbol.prototype, BigInt.prototype)],
    ["arrayMembers", tables.arrayMembers, own(Array.prototype)],
    ["functionMembers", tables.functionMembers, own(Function.prototype)],
    ["primToPrim", tables.primToPrim, []],
  ];
  const before = failed;
  for (const [name, copy, node] of of) {
    const there = listed(name), missing = node.filter((k) => !there.has(k) && !object.has(k));
    if (there.size === 0 || there.size !== copy.size || [...there].some((k) => !copy.has(k))) fail("tables", `${name}: the prover's copy is another list than the kernel's`);
    if (missing.length) fail("tables", `${name} does not have Node's ${missing.join(", ")}`);
  }
  for (const b of answer.bad) fail("tables", b);
  if (failed === before) passed++;
}
{
  // whichever goal says that it is open because of which, none is lost
  const ring = (of: [number, number?][]): string => causes({ goals: of.map(([id, after]) => ({ id, after, verdict: "open", strays: [] })) } as unknown as Result).map((c) => [c.goal.id, ...c.rest.map((g) => g.id)].join("<")).join(" ");
  const before = failed;
  for (const [of, told] of [[[[1], [2, 1], [3, 2]], "1<2<3"], [[[1, 2], [2, 1]], "1<2"], [[[3, 1], [1, 2], [2, 1]], "1<3<2"], [[[5, 4], [4, 3], [3, 5], [9, 5], [7]], "3<5<4<9 7"], [[[2, 2]], "2"], [[[6, 99]], "6"]] as [[number, number?][], string][]) if (ring(of) !== told) fail("causes", `${JSON.stringify(of)} is told as ${ring(of)}, not ${told}`);
  if (failed === before) passed++;
}
{
  // what the command answers, whatever goes wrong: [arguments, exit status, what it prints]
  const open = "open/wrong_downcast_to_parameter.ts", refused = "refused/forms.ts", closed = "closed/wrong_downcast_to_parameter.ts", deep = "commands/nested_too_deeply.ts";
  const commands: [string[], number, RegExp, Record<string, string>?][] = [
    [["check", closed], 0, /goals, \d+ proved$/m], [["check", open], 1, /the cast `p as A` has to be A/], [["check", refused], 3, /cannot tell/],
    [["check", closed, open, refused], 3, /proved[^]*has to be A[^]*cannot tell/], [["check", "--observe", closed], 0, /all of them expected/],
    [["check", deep], 3, /nested too deeply/], [["ir", deep], 3, /no answer.*nested too deeply/], [["info", `${deep}:2:7`], 3, /no answer.*nested too deeply/], [["check", closed], 3, /the kernel does not run/, { TOUCHSTONE_KERNEL: "/nowhere" }],
    [["info", `${open}:10:36`], 0, /claim `p as A`, which has to be A\n[^]*  B, by/], [["info", `${refused}:6:7`], 3, /there may be more[^]*cannot tell/],
    [["ir", closed], 0, /class B extends P/], [["info", `${open}:900:1`], 2, /no such place/], [["info", open], 2, /Exit status/],
    [["check", "open/nowhere.ts"], 2, /no such file/], [["check", "open"], 2, /not a file/], [["check", "commands/common.cts"], 2, /not a module in TypeScript/],
    [["check"], 2, /Exit status/], [["check", "--nonsense", closed], 2, /Exit status/], [["nonsense", closed], 2, /Exit status/],
  ];
  const run = (args: string[], env: Record<string, string> = {}): { status: number | null; text: string; out: string } => {
    const p = spawnSync(process.execPath, [here("../src/cli.ts"), ...args], { encoding: "utf8", cwd: here("."), env: { ...process.env, ...env } });
    return { status: p.status, text: p.stdout + p.stderr, out: p.stdout };
  };
  const before = failed;
  for (const [args, status, prints, env] of commands) {
    const p = run(args, env);
    if (p.status !== status || !prints.test(p.text)) fail(`touchstone ${args.join(" ")}`, `exit status ${p.status}, expected ${status}; it prints ${JSON.stringify(p.text.slice(0, 200))}`);
  }
  const j = run(["check", "--json", "--observe", closed, open, refused, deep]);
  try {
    const all = JSON.parse(j.out) as { status: string; goals: { verdict: string; kind: string; name: string; at: string; to: string }[]; gaps: unknown[]; fault?: string }[];
    for (const x of all) if (new Set(x.goals.map((g) => [g.kind, g.name, g.at, g.to].join())).size !== x.goals.length) fail("touchstone check --json", "two goals that nothing tells apart");
    if (all.map((x) => x.status).join() !== "proved,open,cannot tell,cannot tell" || j.status !== 3 || !all[3]!.fault || !all[1]!.goals.some((g) => g.verdict === "open") || all[2]!.gaps.length === 0) fail("touchstone check --json", `another answer: ${j.out.slice(0, 200)}`);
  } catch (e) { fail("touchstone check --json", `not JSON: ${(e as Error).message}`); }
  // the questions for a reader show parts of the checker by their names
  const asked = mkdtempSync(join(tmpdir(), "touchstone-questions-")), q = spawnSync("python3", [here("review/questions.py"), asked], { encoding: "utf8" });
  rmSync(asked, { recursive: true, force: true });
  if (q.status !== 0) fail("tests/review/questions.py", q.stderr.trim().split("\n").at(-1) ?? "it does not run");
  if (failed === before) passed++;
}
console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
