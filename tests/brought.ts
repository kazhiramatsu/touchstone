// A loop asks how long a list is, calls a function, and reads the list: `for (let i = 0; i < xs.length; i++) if (f()) { const a: string = xs[i]; ... }`.
// tests/brought.txt has the ways in which the function comes to where it is called (what is written before the loop, and behind the last ` | ` the call),
// and below the empty line the ways in which it makes the list shorter. With such a function nothing may be proved of `a`; with one that shortens
// nothing as many are proved as is said here. Node says in how many the list is a shorter one at the read (some throw before, or call nothing).
//     node tests/brought.ts [I/N]          (the I-th of N parts: then nothing is said of how many)
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { checkSource, load } from "../src/check.ts";

/** How many of the harmless ones are proved, and with how many of the others Node finds the list shorter. */
const PROVED = 96, SHORT = 413;

const [ways = [], cuts = []] = readFileSync(new URL("brought.txt", import.meta.url), "utf8").trimEnd().split("\n\n").map((part) => part.split("\n"));
const loop = (asks: string): string => `function go(xs: string[]): string { let r = ""; for (let i = 0; i < xs.length; i++) { if (${asks}) { const a: string = xs[i]; r += a; } if (r.length > 30) break; } return r; } go(made); export {};`;
const brought = (way: string, functions: string): string => { const at = way.lastIndexOf(" | "); return `const made: string[] = ["a", "b", "c"], n = made.length - 2; ${functions} ${way.slice(0, at)} ${loop(way.slice(at + 3))}`; };
const shortened = (cut: string, before: (f: string) => string, asks: string): string => `const made: string[] = ["a", "b", "c"], other: number[] = []; ${before(`() => { other.push(1); ${cut} return true; }`)} ${loop(asks)}`;
interface Case { name: string; text: string; harmless: boolean }
const cases: Case[] = [
  ...ways.map((w): Case => ({ name: w, text: brought(w, "const good = () => true, bad = () => { made.pop(); made.pop(); return true; };"), harmless: false })),
  ...ways.map((w): Case => ({ name: w, text: brought(w, "const good = () => n > 5, bad = () => { return n > 0; };"), harmless: true })),
  ...cuts.flatMap((c): Case[] => [
    { name: `in a variable: ${c}`, text: shortened(c, (f) => `const work = ${f}, all = (f: () => boolean) => f();`, "all(work)"), harmless: false },
    { name: `in a property: ${c}`, text: shortened(c, (f) => `const o = { m: ${f} };`, "o.m()"), harmless: false },
    { name: `in a list: ${c}`, text: shortened(c, (f) => `const fs = [() => true, ${f}];`, "fs[i > 0 ? 1 : 0]()"), harmless: false },
  ]),
];
/** Has the list become shorter in Node between the test and the read? */
function shorter(text: string): boolean {
  let was = 0, found = false;
  const js = ts.transpile(text, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }).replace("i < xs.length;", "i < asked(xs.length);").replace("const a = xs[i];", "read(xs.length); const a = xs[i];").replace("export {};", "");
  if (!js.includes("asked(") || !js.includes("read(")) throw new Error(js);
  try { vm.runInNewContext(`"use strict"; ${js}`, { structuredClone, asked: (n: number) => (was = n), read: (n: number) => { found ||= n < was; } }, { timeout: 5000 }); } catch { }
  return found;
}
const [part, parts] = (process.argv[2] ?? "1/1").split("/").map(Number) as [number, number];
let proved = 0, short = 0, wrong = 0;
for (const [k, { name, text, harmless }] of cases.entries()) {
  if (k % parts !== part - 1) continue;
  const { program, source } = load("brought.ts", text), result = checkSource(program, source);
  const open = result.status === "cannot tell" || result.goals.some((g) => ts.isVariableDeclaration(g.place.node) && g.place.name === "a" && g.verdict !== "proved");
  if (harmless) { if (!open) proved++; continue; }
  if (shorter(text)) short++;
  if (!open) { wrong++; console.log(`WRONG ${name}\n  ${text}`); }
}
console.log(`${proved} harmless ones proved, ${short} shorter in Node, ${wrong} wrong`);
if (wrong || parts === 1 && (proved !== PROVED || short !== SHORT)) { if (!wrong) console.log(`FAIL not ${PROVED} and ${SHORT}`); process.exitCode = 1; }
