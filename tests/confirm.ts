// What is asked of a text with tests in it before it is written (src/confirm.ts): each of these has something in it that a writer
// with a fault could have done, and none may be let through.
import ts from "typescript";
import { checkSource, load } from "../src/check.ts";
import { keep, undone, worse } from "../src/confirm.ts";

const IS_A = 'function $isA<T>(x: T | {} | undefined | null): T { if (x instanceof A) return x as any; throw new TypeError("no A"); }', NON = "function $isNonNull(): never { while (true) (null as any).$isNonNull; }";
const names = new Set(["$isA", "$isNonNull"]), parsed = (text: string): ts.SourceFile => ts.createSourceFile("x.ts", text, ts.ScriptTarget.ESNext, true);
const why = (program: string, written: string): string | undefined => undone(parsed(program), parsed(written), names).why;
const P = "class A { n = 1; }\nconst v: any = new A();\n", W = P + IS_A.replace(/^/, "\n").replace(/$/, "\n");
/** The program behind `P`, the same with its tests, and what is said of it. */
const texts: [string, string, RegExp | undefined][] = [
  ["(v as A).n;", "($isA(v) as A).n;", undefined],
  ["v!.n;", "(v ?? $isNonNull())!.n;", undefined],
  ["const f = (): void => { }\nf()\nv!.n;", "const f = (): void => { }\nf()\n;(v ?? $isNonNull())!.n;", undefined],
  ["if (v) { }\nv!.n;", "if (v) { }\n;(v ?? $isNonNull())!.n;", undefined],
  // (without the semicolon it is a call of what stands before it, or of what comes of that)
  ["const f = (x: any): any => x\nf(v)\nv!.n;", "const f = (x: any): any => x\nf(v)\n(v ?? $isNonNull())!.n;", /read otherwise|not in the program|missing/],
  ["if (v) v!.n;", "if (v) ;(v ?? $isNonNull())!.n;", /read otherwise|missing/],
  ["(v as A).n;", "($isA(v) as A).m;", /not as it was at 3:10/],
  ["(v as A).n;", "($isA(v) as A).n; v.n = 2;", /read otherwise|not in the program/],
  ["(v as A).n;", "($isA(v, 1) as A).n;", /otherwise than for a test|read otherwise/],
  ["(v as A).n;", "($isA(v, $isA) as A).n;", /otherwise than for a test|read otherwise/],
  ["(v as A).n; let g: any;", "(v as A).n; let g: any = $isA;", /otherwise than for a test|not in the program/],
  ["v.f(v);", "$isA(v.f)(v);", /around no value/],
  ["(v.f)(v);", "($isA(v.f))(v);", /around no value/],
  ["v.f`x`;", "$isA(v.f)`x`;", /around no value/],
  ["v?.a.b;", "$isA(v?.a).b;", /around no value/],
  ["v?.a!.b;", "$isA(v?.a)!.b;", /around no value/],
  ["v.n = 1;", "$isA(v.n) = 1;", /around no value|no TypeScript/],
  ["v.n++;", "$isA(v.n)++;", /around no value|no TypeScript/],
  ["delete v.n;", "delete $isA(v.n);", /around no value/],
  ["[v.n] = [1];", "[$isA(v.n)] = [1];", /around no value|no TypeScript/],
  ["function f(): any { return v; }", "function f(): any { return\n" + NON + "\nv; }", /missing/],
  ["(v as A).n;", "($isA(v) as A).n", /not as it was/],
];
/** What is no test, whatever it is called. */
const functions = [
  IS_A.replace("x as any;", "new A() as any;"), IS_A.replace("return x as any;", "{ v = 1; return x as any; }"), IS_A.replace('throw new TypeError("no A"); ', ""), IS_A.replace("x instanceof A", "f(x)"), IS_A.replace("x instanceof A", "x.n === null"),
  IS_A.replace('"no A"', "f()"), IS_A.replace("function", "async function"), IS_A.replace("function ", "function* "), IS_A.replace("x instanceof A", "(x = 1) === null"), IS_A.replace(" {}", " {}, y = f()"), IS_A.replace("x instanceof A", "x instanceof f()"),
  IS_A.replace("if (x instanceof A) return x as any;", "try { if (x instanceof A) return x as any; } catch { v = 1; }"), IS_A.replace("if (x instanceof A) return x as any;", "try { if (x instanceof A) return x as any; } finally { return 1 as any; }"),
  IS_A.replace("if (x instanceof A) return x as any;", "try { if (x instanceof A) return x as any; } catch { } finally { return 1 as any; }"),
  NON.replace("while (true)", "while (false)"), NON.replace("null as any", "v as any"), NON.replace(").$", ")?.$"), NON.replace("(): never", "(x = f()): never"), NON.replace("while", "f(); while"),
];
/** What asks for numbers and bits is one, and what is none for all that it looks like it. */
const IS_E = IS_A.replace("x instanceof A", 'x === null || x === 0 || x === -2 || typeof x === "number" && (x | 0) === x && (x & -8) === 0');
const IS_R = IS_A.replace("x instanceof A", 'typeof x === "number" && (x | 0) === x && x >= 0 && x <= 39');
const noRanges = [["x >= 0", "v >= 0"], ["x >= 0", "x >= v"], ["x >= 0", "x > f()"], ["x <= 39", "x <= f()"], ["x <= 39", "f() <= 39"], ['typeof x === "number" && ', ""]].map(([a, b]) => IS_R.replace(a!, b!));
const noNumbers = [["typeof x", "typeof v"], ['"number"', '"object"'], ['typeof x === "number" && ', ""], [' && (x | 0) === x && ', ' || '], ["(x | 0) === x", "(x | v) === x"], ["(x | 0) === x", "(x | 0) === v"], ["(x | 0) === x", "(x | 0) === f()"], ["(x | 0)", "(v | 0)"],
  ["(x | 0)", "(x + 0)"], ["(x & -8) === 0", "(x & -8) === v"], ["(x & -8)", "(v & -8)"], ["(x & -8)", "(x & v)"], ["=== -2", "=== -v"], ["=== -2", "== -2"], ["=== 0 || x", "=== v || x"], ["x === 0", "v === 0"]].map(([a, b]) => IS_E.replace(a!, b!));
export function confirms(): string[] {
  const wrong: string[] = [];
  for (const f of [IS_E, IS_R]) if (why(P, `${P}\n${f}\n`) !== undefined) wrong.push(`a test for numbers: ${why(P, `${P}\n${f}\n`)}`);
  for (const [a, b, no] of texts) { const is = why(P + a, W + b); if (no ? is === undefined || !no.test(is) : is !== undefined) wrong.push(`${JSON.stringify(b)}: ${is}`); }
  for (const f of [...functions, ...noNumbers, ...noRanges]) { const is = why(P, `${P}\n${f}\n`); if (!is || !/is no test/.test(is)) wrong.push(`${JSON.stringify(f)}: ${is}`); }
  if (why(P, `${P}\n${IS_A}\n\n${IS_A}\n`) === undefined) wrong.push("a function that is there twice");
  if (why(P, `${P}\n/* */${IS_A}\n`) === undefined) wrong.push("something beside a function that has been added");
  if (why(P, `${P}(`) !== "it is no TypeScript") wrong.push("what cannot be read");
  // a goal that has come out worse: the test is not there, or it asks for something else
  const Q = `${P}const given = (): any => null, a: A = given() as A;\nfunction use(a: A): void { console.log(a.n); }\nuse(a);\n`, answer = (text: string, tested = false): ReturnType<typeof checkSource> => { const { program, source } = load("x.ts", text); return checkSource(program, source, Infinity, { tested }); };
  const t = answer(Q, true), put = Q.replace("given() as A", "$isA(given()) as A"), asked = (text: string): string | undefined => { const r = answer(text), how = undone(t.file, r.file, names); return how.why ?? worse(keep(t), r, how); };
  if (asked(`${put}\n${IS_A}\n`) !== undefined) wrong.push(`a test that is enough: ${asked(`${put}\n${IS_A}\n`)}`);
  if (!/^3:\d+ the variable `a` is open there, and was not$/.test(asked(Q) ?? "")) wrong.push(`no test: ${asked(Q)}`);
  if (!/ is open there, and was not$/.test(asked(`${put}\n${IS_A.replace("x instanceof A", "x === null || x instanceof A")}\n`) ?? "")) wrong.push("a test for something else");
  if (!/^it cannot tell/.test(worse(keep(t), { ...answer(Q), fault: "it stopped" }, undone(t.file, t.file, names)) ?? "")) wrong.push("no answer");
  return wrong;
}
