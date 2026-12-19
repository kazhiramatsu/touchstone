// The tests.    node tests/run.ts [--write]
//
// tests/open     programs whose types say something else than what stands there (garnet's open cases, and what was found
//                since): each is reported as tests/open/expected.txt has it. --write writes that file anew.
// tests/closed   the same programs mended: every goal is proved.
// tests/rules    one program for each thing the rules say, all goals proved or open as their first line says.
// tests/refused  programs with something there is no rule for, at the places their first line says.
//
// The names in the kernel's tables are held to Node's: a member of an array that the table does not know would be read as
// undefined.
//
// Every program but the refused also runs under Node and nothing may show there that the certificate does not have, and
// the kernel's reader is held to what it was sent.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { check, position, type Result } from "../src/check.ts";
import { observe } from "../src/observe.ts";
import * as tables from "../src/tables.ts";

process.env["TOUCHSTONE_ECHO"] = "1";
const here = (p: string): string => fileURLToPath(new URL(p, import.meta.url));
const programs = (d: string): string[] => (existsSync(here(d)) ? readdirSync(here(d)).filter((f) => f.endsWith(".ts")).sort() : []);
let failed = 0, passed = 0;
const fail = (name: string, what: string): void => { failed++; console.log(`FAIL  ${name}: ${what}`); };

function told(r: Result): string[] {
  if (r.status === "cannot tell") return [`cannot tell: ${r.fault ?? r.gaps.map((g) => `${position(g.node)} ${g.why}`).join("; ")}`];
  return r.goals.filter((g) => g.verdict === "open").map((g) => `${position(g.place.node)} ${g.place.kind} ${g.place.name}: ${g.strays.map((s) => s.name).join(", ")}${g.after === undefined ? "" : " (a consequence)"}`);
}
function underNode(name: string, r: Result): boolean {
  const o = observe(r);
  if (o.failed) { fail(name, `it does not run: ${o.failed}`); return false; }
  for (const m of o.misses.slice(0, 5)) fail(name, `under Node ${m.where} (${m.at}) was ${m.seen}, which the certificate does not have`);
  if (o.changed) fail(name, "with its values recorded it does something else");
  if (o.ended) fail(name, `it ends early: ${o.ended}`);
  return o.misses.length === 0 && !o.changed && !o.ended;
}

const expected = here("open/expected.txt"), lines: string[] = [];
const want = new Map<string, string[]>();
if (existsSync(expected)) for (const block of readFileSync(expected, "utf8").split(/\n\n+/)) { const [name, ...rest] = block.trim().split("\n"); if (name) want.set(name, rest.map((l) => l.trim())); }
for (const f of programs("open")) {
  const name = `open/${f}`, r = check(here(name)), got = told(r);
  lines.push(`${f}\n${got.map((l) => `  ${l}`).join("\n")}\n`);
  const ran = underNode(name, r);
  if (r.status !== "open") fail(name, `${r.status}, not open: ${got[0] ?? ""}`);
  else if (!process.argv.includes("--write") && JSON.stringify(got) !== JSON.stringify(want.get(f) ?? [])) fail(name, `reported otherwise than expected:\n        ${got.join("\n        ")}`);
  else if (ran) passed++;
}
if (process.argv.includes("--write")) writeFileSync(expected, lines.join("\n"));

for (const d of ["closed", "rules"]) for (const f of programs(d)) {
  const name = `${d}/${f}`, r = check(here(name));
  // (a test of the rules says on its first line what is open: `// open: 12:3, 14:1`; nothing said, nothing open)
  const says = d === "rules" ? /^\/\/ open: (.*)/.exec(readFileSync(here(name), "utf8"))?.[1]?.split(", ") ?? [] : [];
  const open = r.goals.filter((g) => g.verdict === "open").map((g) => position(g.place.node));
  const ran = underNode(name, r);
  if (r.status === "cannot tell") fail(name, told(r)[0]!);
  else if (JSON.stringify(open) !== JSON.stringify(says)) fail(name, `open at ${open.join(", ") || "nothing"}, expected ${says.join(", ") || "nothing"}`);
  else if (ran) passed++;
}
for (const f of programs("refused")) {
  const name = `refused/${f}`, r = check(here(name)), says = /^\/\/ no rule: (.*)/.exec(readFileSync(here(name), "utf8"))?.[1];
  const at = [...new Set(r.gaps.map((g) => position(g.node)))].sort((a, b) => a.localeCompare(b, "en", { numeric: true })).join(", ");
  if (r.status !== "cannot tell" || r.fault) fail(name, `${r.fault ?? r.status}, not refused`);
  else if (at !== says) fail(name, `no rule at ${r.gaps.map((g) => `${position(g.node)} (${g.why})`).join(", ")}; expected ${says ?? "its first line to say where"}`);
  else passed++;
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
  if (failed === before) passed++;
}
console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
