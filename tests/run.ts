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
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Result } from "../src/check.ts";
import { causes } from "../src/report.ts";
import * as tables from "../src/tables.ts";
import { expected, held, judge, shown, told } from "./held.ts";
import { answer } from "./tables.ts";

process.env["TOUCHSTONE_ECHO"] = "1";
const here = (p: string): string => fileURLToPath(new URL(p, import.meta.url));
let failed = 0, passed = 0;
const fail = (name: string, what: string): void => { failed++; console.log(`FAIL  ${name}: ${what}`); if (process.argv.includes("--first")) process.exit(1); };

const write = process.argv.includes("--write"), lines: string[] = [], met = new Set<string>(), want = expected();
for (const h of held("open", "closed", "rules", "refused")) {
  const { result: r, wrong } = judge(h, h.kind === "refused" ? undefined : shown(h), write && h.kind === "open" ? undefined : want.get(h.name));
  if (h.kind === "open") {
    lines.push(`${h.name.slice(5)}\n${told(r).replace(/^/gm, "  ")}\n`);
    if (r.status !== "open") fail(h.name, `${r.status}, not open`);
  }
  if (h.kind === "refused") for (const g of r.gaps) met.add(g.why);
  for (const w of wrong) if (!write || !w.startsWith("reported otherwise")) fail(h.name, w);
  if (wrong.length === 0) passed++;
}
if (write) writeFileSync(here("open/expected.txt"), lines.join("\n"));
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
