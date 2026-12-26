// How control goes through a function (`ways` in src/lower.ts), held to every path that small random functions can take: which
// `let x;` has a value wherever it is read, and which functions come to their end. What a path does is what Node does.
import ts from "typescript";
import { load } from "../src/check.ts";
import { lower } from "../src/lower.ts";
import { Random } from "./programs.ts";

/** What is asked at run time: `c()` is a choice, `t()` may throw, `v()` is a value, `w()` one that is a
 *  choice, `r(x)` reads, `xs()` has a few elements,
 *  `s()` is a step of a loop. */
const HEAD = `const c = (): boolean => Math.random() < 0.5, t = (): void => {}, v = (): number => 1, w = (): any => c(), r = (x: number): number => x, xs = (): number[] => [1], s = (): void => {};\n`;

function body(r: Random): string {
  let labels = 0;
  const list = (depth: number, within: Within, n = r.below(3) + (depth ? 0 : 2)): string => Array.from({ length: n }, () => one(depth, within)).join(" ");
  const block = (depth: number, within: Within): string => `{ ${list(depth + 1, within)} }`;
  const loop = (depth: number, within: Within, own: string[]): string => {
    const inside = { loop: true, switch: false, labels: [...within.labels, ...own.flatMap((l) => [`break ${l};`, `continue ${l};`])] }, b = `{ s(); ${list(depth + 1, inside)} }`;
    const [first, test, next] = [["", "x = v()", "r(x)"], ["", "true", "c()", "c()", "x = w()", "(x = w())"], ["", "", "x = v()", "r(x)"]].map((all) => r.pick(all)) as [string, string, string];
    return r.pick([`for (${first}; ${test}; ${next}) ${b}`, `while (${test || "(true)"}) ${b}`, `do ${b} while (${test || "true"});`, `for (const e of xs()) ${b}`, `for (const k in xs()) ${b}`]);
  };
  const one = (depth: number, within: Within): string => {
    const simple = ["x = v();", "x = v();", "(x) = v();", "r(x);", "c();", "t();", "x = r(x);", "(() => r(x))();", ";", "return 1;", "return r(x);", "throw c();",
      ...(within.loop || within.switch ? ["break;", "break;"] : []), ...(within.loop ? ["continue;", "continue;"] : []), ...within.labels];
    if (depth > 2 || r.below(5) < 2) return r.pick(simple);
    const own = `L${++labels}`, another = `L${++labels}`, labeled = { ...within, labels: [...within.labels, `break ${own};`] };
    switch (r.below(9)) {
      case 0: return `if (${r.pick(["c()", "c()", "x = w()"])}) ${block(depth, within)}`;
      case 1: return `if (c()) ${block(depth, within)} else ${block(depth, within)}`;
      case 2: {
        const cases = Array.from({ length: 1 + r.below(3) }, () => `case ${r.pick(["c()", "c()", "c()", "x = w()", "(r(x), c())"])}: ${list(depth + 1, { ...within, switch: true })}`);
        if (r.below(3)) cases.splice(r.below(cases.length + 1), 0, `default: ${list(depth + 1, { ...within, switch: true })}`);
        return `switch (${r.pick(["true", "true", "x = w()", "(x = w())"])}) { ${cases.join(" ")} }`;
      }
      case 3: return `${own}: ${block(depth, labeled)}`;
      case 4: return `${own}: ${another}: ${loop(depth, within, [own, another])}`;
      case 5: return `${own}: ${loop(depth, within, [own])}`;
      case 6: {
        const [a, b, d] = [`try { t(); ${list(depth + 1, within)} }`, ` catch { ${list(depth + 1, within)} }`, ` finally { ${list(depth + 1, within)} }`];
        return r.pick([a + b, a + d, a + b + d]);
      }
      default: return loop(depth, within, []);
    }
  };
  return list(0, { loop: false, switch: false, labels: [] });
}
interface Within { loop: boolean; switch: boolean; labels: string[] }

/** Each path through the function, one after the other: does one read what is undefined there, does one give x a value,
 *  and does one come to the end?
 *  (`all`: are these all the paths?) */
function paths(text: string): { reads: boolean; gives: boolean; ends: boolean; all: boolean } {
  const f = new Function("c", "t", "v", "w", "r", "xs", "s", `let x; ${text} return "the end";`) as (...as: unknown[]) => unknown, found = { reads: false, gives: false, ends: false, all: true }, LONG = 9, stop = {}, thrown = {};
  let choices: boolean[] = [], at = 0, steps = 0;
  const c = (): boolean => { if (at === LONG) { found.all = false; throw stop; } return ((steps = 0), choices[at++] ??= false); };
  const s = (): void => { if (steps++ > 50) throw stop; };      // (without a choice it goes round for ever)
  const r = (x: unknown): unknown => { found.reads ||= x === undefined; return x; };
  for (let n = 0; n < 20_000; n++) {
    at = steps = 0;
    try { if (f(c, () => { if (c()) throw thrown; }, () => ((found.gives = true), 1), () => { const is = c(); found.gives = true; return is; }, r, () => (c() ? (c() ? [1, 2] : [1]) : []), s) === "the end") found.ends = true; } catch { }
    choices.length = at;
    while (choices.at(-1)) choices.pop();
    if (!choices.length) return found;
    choices[choices.length - 1] = true;
  }
  return { ...found, all: false };
}

/** What chance seldom makes: the case above falls into one whose own question gives x its value. */
const RARE = ["switch (true) { case c(): case x = w(): r(x); }", "switch (true) { case c(): break; case x = w(): r(x); }"];

export function wrongWays(): string[] {
  const r = new Random(17), bodies = [...RARE, ...Array.from({ length: 1500 }, () => body(r))];
  const { program, source } = load("ways.ts", HEAD + bodies.map((b, i) => `function f${i}(): number { let x!: number; ${b} }\n`).join("")), { at, program: { fns } } = lower(program, source), wrong: string[] = [];
  /** The nodes for which the lowering has written down that something undefined is there. */
  const undef = new Set(fns.flatMap(({ code }, f) => code.flatMap((i, n) => (i[0] === "undef" ? [at[f]![n]!] : [])))), counts = [0, 0, 0, 0];
  for (const [i, b] of bodies.entries()) {
    const f = source.statements.find((s): s is ts.FunctionDeclaration => ts.isFunctionDeclaration(s) && s.name!.text === `f${i}`)!.body!, d = (f.statements[0] as ts.VariableStatement).declarationList.declarations[0]!;
    const is = paths(b), says = { reads: undef.has(d), ends: undef.has(f) };
    counts[says.reads ? 1 : 0]!++; counts[says.ends ? 3 : 2]!++;
    // (what nobody gives anything is undefined, whoever reads it)
    const lacks = is.reads || !is.gives;
    if (lacks !== says.reads && (is.reads || is.all)) wrong.push(`${is.reads ? "x is read before it has a value" : is.gives ? "x has a value wherever it is read" : "x never gets a value"}: ${b}`);
    if (is.ends !== says.ends && (is.ends || is.all)) wrong.push(`${is.ends ? "it comes to its end" : "it never comes to its end"}: ${b}`);
  }
  if (counts.some((n) => n < 100)) wrong.push(`only so many without and with a value, without and with an end: ${counts.join(", ")}`);
  return wrong;
}
if (process.argv[1]?.endsWith("/ways.ts")) { const w = wrongWays(); console.log(w.length, w.sort((a, b) => a.length - b.length).slice(0, 12).join("\n")); }
