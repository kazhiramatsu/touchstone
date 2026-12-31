// What no program brings out of the checker: what it says when the kernel and the prover do not agree or the lowering has
// forgotten something, which goal stands for a ring of them, and how two texts are held against each other.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { answer, check, checkSource, load, position, type Result, compilerOptions } from "../src/check.ts";
import { besides } from "../src/beside.ts";
import { clearly, kept, readIn } from "../src/bundle.ts";
import { SYMBOLS, sources, target, type Args, type AVal, type Class, type Fn, type Instr, type Makes } from "../src/ir.ts";
import { ask, type Verdict } from "../src/kernel.ts";
import { ASYNC_GENERATOR, EACH, GENERATOR, PROMISE, HELPER, arrayCalls, borrowed, libraryCalls, libraryClasses, libraryConstants, libraryNews } from "../src/library.ts";
import { lower, type Lowered } from "../src/lower.ts";
import { isKnown, kindThere, nodeCalls, nodeConstants, nodeNews } from "../src/node.ts";
import { compare, instrument, record } from "../src/observe.ts";
import { broken } from "../src/form.ts";
import { prove, type Held } from "../src/prove.ts";
import { causes, json, report } from "../src/report.ts";
import { arrayKeeps } from "../src/tables.ts";
import { nodes, unlike } from "../src/translations.ts";
import { wrongBorn, wrongSoon, wrongStatics } from "./born.ts";
import { wrongFound, wrongGiven, wrongHanded, wrongNames, wrongNarrowed } from "./narrowed.ts";
import { PARTS, wrongRetyped } from "./retyped.ts";
import { wrongActs, wrongWaiting } from "./waiting.ts";
import { wrongTheirs } from "./theirs.ts";
import { wrongTypes } from "./types.ts";
import { wrongWays } from "./ways.ts";

const same = (what: string, is: unknown, want: unknown): string[] => (JSON.stringify(is) === JSON.stringify(want) ? [] : [`${what}: ${JSON.stringify(is)}, expected ${JSON.stringify(want)}`]);
const lowered = (text: string): { source: ts.SourceFile; made: Lowered } => { const { program, source } = load("parts.ts", text); return { source, made: lower(program, source) }; };
const said = (r: Result): unknown => [r.status, r.fault ?? null, r.gaps.length, r.goals.length];

const OPEN = `class A { a: string = "a"; }\nclass B { }\nconst good: A = new A();\nconst bad: A = new B() as any;\nvoid good.a;\n`;
const REFUSED = `const any: any = { };\nimport a = b.c;\n`;
/** Every instruction that reads something, and one function that never runs. */
const ALL = `class P { p: any = 1; constructor(x?: any) { this.p = x; } m(x?: any): any { return x; } }
class A extends P { constructor() { super(1); } n(): any { return [super.m, super.m(1)]; } }
const held: any = { get h(): any { return 1; }, set h(v: any) { } }; held.h = held.h; void new A().n();
const one: any = new P(2), list: any[] = [one, ...[2]], key: any = "p";
const f: any = (x: any): any => x; let two: any = -one.p + 1; two = f(one[key]); one[key] = two; one.m(two); (one.m as any)(two); list.push(two); list.pop(); void one.p.toString(); void Object.keys(one);
if (one instanceof A) one.m(); if ("p" in one) one.m(); if (one.p === 1) one.m(); if (Array.isArray(one)) two = one;
for (const x of list) { try { throw x; } catch (e) { console.log("%j", e); } }
function never(): any { return [one, two]; }
const all = (...rest: any[]): any => { const { p, ...others } = { p: 1, ...one }, [first, ...more] = [...rest, 1]; return [p, others, first, more]; }; all(1, ...list); one.m(...list); void new P(...list); class Q extends P { constructor(...xs: any[]) { super(...(xs as [any])); } } void new Q(1);
void new RegExp(\`\${two}\`); void new Blob([1]); delete one.none; console.log(Number(two), "%j", 1); void new A(); void { [key]: one };
two = two | one.p; one.p |= two; class R { constructor() { void new.target; } } void new R(); void Object.setPrototypeOf({ }, one);
`;
/** The places that an instruction reads, as ways to let it read another instead. (src/ir.ts has the same list, as `sources`.) */
type Read = (q: number) => Instr;
function reads(i: Instr): Read[] {
  const given = ([fixed, more]: Args, to: (as: Args) => Instr): Read[] => [...fixed.map((_, j): Read => (q) => to(more === undefined ? [fixed.with(j, q)] : [fixed.with(j, q), more])), ...(more === undefined ? [] : [(q: number): Instr => to([fixed, q])])];
  switch (i[0]) {
    case "op": return i[2].map((_, j): Read => (q) => ["op", i[1], i[2].with(j, q), i[3]]);
    case "bitwise": return [(q) => ["bitwise", i[1], q, i[3], i[4]], (q) => ["bitwise", i[1], i[2], q, i[4]]];
    case "update": return [(q) => ["update", i[1], q, i[3], i[4], i[5]], (q) => ["update", i[1], i[2], i[3], q, i[5]]];
    case "lib": return i[2].map((_, j): Read => (q) => ["lib", i[1], i[2].with(j, q)]);
    case "cls": return i[3] === null ? [] : [(q) => ["cls", i[1], i[2], q]];
    case "copy": return [(q) => ["copy", i[1], q]];
    case "assume": { const t = i[3]; return [(q) => ["assume", i[1], q, t, i[4]], ...(t[0] === "inst" || t[0] === "same" || t[0] === "there" ? [(q: number): Instr => ["assume", i[1], i[2], [t[0], q], i[4]]] : t[0] === "tag" ? [(q: number): Instr => ["assume", i[1], i[2], ["tag", t[1], q], i[4]]] : t[0] === "prop" && t[2][0] === "inst" ? [(q: number): Instr => ["assume", i[1], i[2], ["prop", t[1], ["inst", q]], i[4]]] : [])]; }
    case "get": case "own": return [(q) => [i[0], i[1], q, i[3]]];
    case "accessor": return [(q) => (i as Instr[number][]).with(2, q) as unknown as Instr];
    case "protoOf": case "target": return [(q) => [i[0], i[1], q]];
    case "relink": return [(q) => ["relink", q, i[2]], (q) => ["relink", i[1], q]];
    case "delete": return [(q) => ["delete", q, i[2]]];
    case "shrink": return [(q) => ["shrink", q]];
    case "set": case "define": case "preset": case "getter": case "setter": return [(q) => [i[0], q, i[2], i[3]], (q) => [i[0], i[1], i[2], q]];
    case "getSuper": return [(q) => ["getSuper", i[1], q, i[3], i[4]], (q) => ["getSuper", i[1], i[2], q, i[4]]];
    case "index": return [(q) => (i[4] ? ["index", i[1], q, i[3], true] : ["index", i[1], q, i[3]]), (q) => (i[4] ? ["index", i[1], i[2], q, true] : ["index", i[1], i[2], q])];
    case "setIndex": return [1, 2, 3].map((n) => (q: number) => i.with(n, q) as Instr);
    case "defineIndex": return [(q) => [i[0], q, i[2], i[3]], (q) => [i[0], i[1], q, i[3]], (q) => [i[0], i[1], i[2], q]];
    case "accessorIndex": return [(q) => ["accessorIndex", q, i[2], i[3], i[4]], (q) => ["accessorIndex", i[1], q, i[3], i[4]], (q) => ["accessorIndex", i[1], i[2], q, i[4]]];
    case "elem": case "values": return [(q) => [i[0], i[1], q]];
    case "putElem": case "putNamed": return [(q) => [i[0], q, i[2]], (q) => [i[0], i[1], q]];
    case "spread": return [(q) => ["spread", q, i[2], i[3], i[4]], (q) => ["spread", i[1], q, i[3], i[4]]];
    case "assign": return [(q) => ["assign", q, i[2], i[3]], (q) => ["assign", i[1], q, i[3]]];
    case "coerce": return [(q) => ["coerce", q]];
    case "throw": return [(q) => ["throw", q]];
    case "call": { const [op, d, f, self, ...as] = i; return [(q) => [op, d, q, self, ...as], (q) => [op, d, f, q, ...as], ...given(as, (as) => [op, d, f, self, ...as])]; }
    case "callm": { const [op, d, o, k, ...as] = i; return [(q) => [op, d, q, k, ...as], ...given(as, (as) => [op, d, o, k, ...as])]; }
    case "callSuper": { const [op, d, o, u, k, ...as] = i; return [(q) => [op, d, q, u, k, ...as], (q) => [op, d, o, q, k, ...as], ...given(as, (as) => [op, d, o, u, k, ...as])]; }
    case "new": { const [op, d, f, ...as] = i; return [(q) => [op, d, q, ...as], ...given(as, (as) => [op, d, f, ...as])]; }
    case "super": { const [op, o, c, ...as] = i; return [(q) => [op, q, c, ...as], ...given(as, (as) => [op, o, c, ...as])]; }
    case "prim": case "const": case "undef": case "null": case "fn": case "obj": case "arr": case "outside": case "nums": case "typed": case "catch": case "norule": case "home": return [];
  }
}

/** For each part what is wrong with it. */
export const parts: Record<string, () => string[]> = {
  "a kernel that answers otherwise"() {
    const by = (text: string, kernel: typeof ask): unknown => { const { source, made } = lowered(text); return said(answer(source, made, Infinity, kernel)); };
    const refusing = (...refused: Verdict["refused"]) => (): Verdict => ({ accepted: false, proved: [], refused });
    const at = (kind: string): [number, number] => { const { made } = lowered(OPEN); return [0, made.program.fns[0]!.code.findIndex((i) => i[0] === kind)]; };
    return [
      ...same("as it is", by(OPEN, ask), ["open", null, 0, 6]),
      ...same("it proves what is open", by(OPEN, (_p, goals) => ({ accepted: true, proved: goals.map(() => true), refused: [] })), ["cannot tell", "the kernel's answer for the place at 4:7 is not what its certificate says", 0, 0]),
      ...same("it does not prove what is closed", by(OPEN, (_p, goals) => ({ accepted: true, proved: goals.map(() => false), refused: [] })), ["cannot tell", "the kernel's answer for the place at 1:1 is not what its certificate says", 0, 0]),
      ...same("it refuses what the prover has finished", by(OPEN, refusing(at("cls"))), ["cannot tell", "the kernel refuses the certificate at 1:1 (cls)", 0, 0]),
      ...same("it refuses, and does not say where", by(OPEN, refusing()), ["cannot tell", "the kernel refuses the certificate", 0, 0]),
      ...same("there is no rule", by(REFUSED, ask), ["cannot tell", null, 1, 0]),
      ...same("there is no rule, and it refuses something else too", by(REFUSED, (p, goals, cert) => ({ ...ask(p, goals, cert), refused: [...ask(p, goals, cert).refused, [0, 0]] })), ["cannot tell", "the kernel refuses the certificate at 1:1 (undef)", 1, 0]),
    ];
  },
  "a lowering that forgets something"() {
    const { source, made } = lowered(ALL), { fns } = made.program, accepts = (): Verdict => ({ accepted: true, proved: [], refused: [] }), met = new Set<string>(), bad: string[] = [];
    const broken = (f: number, n: number, i: Instr): Lowered => ({ ...made, places: [...made.places, { name: "", kind: "value", node: source, goal: undefined, home: f }], program: { ...made.program, home: [...made.program.home, f], fns: fns.with(f, { ...fns[f]!, code: fns[f]!.code.with(n, i) }) } });
    for (const [f, fn] of fns.entries()) for (const [n, i] of fn.code.entries()) for (const [j, read] of reads(i).entries()) {
      const r = answer(source, broken(f, n, read(made.places.length)), Infinity, accepts), runs = r.proof.runs(f), told = r.fault?.startsWith(`the lowering reads a place that it never wrote (${i[0]} at `) === true;
      if (runs !== told) bad.push(`operand ${j} of ${JSON.stringify(i)} in ${fn.name}, which ${runs ? "runs" : "never runs"}: ${r.fault ?? "nothing is said"}`);
      if (runs) met.add(`${i[0]}${i[0] === "assume" ? ` ${i[3][0]}` : ""} ${j}`);
    }
    const asking: Lowered = { ...made, places: [...made.places, { name: "lost", kind: "variable", node: source.statements[2]!, goal: 0, home: 0 }], program: { ...made.program, home: [...made.program.home, 0] } };
    return [...bad, ...same("the operands that were tried", [...met].sort(), ["accessor 0", "assign 0", "assign 1", "assume arr 0", "assume born 0", "assume has 0", "assume inst 0", "assume inst 1", "assume made 0", "assume prop 0", "assume same 0", "assume same 1", "assume sparse 0", "assume tag 0", "assume tag 1", "assume there 0", "assume there 1", "assume truthy 0", "assume typeof 0", "bitwise 0", "bitwise 1", "call 0", "call 1", "call 2", "call 3", "call 4", "callSuper 0", "callSuper 1", "callSuper 2", "callm 0", "callm 1", "callm 2", "callm 3", "cls 0", "coerce 0", "copy 0", "define 0", "define 1", "defineIndex 0", "defineIndex 1", "defineIndex 2", "delete 0", "elem 0", "get 0", "getSuper 0", "getSuper 1", "getter 0", "getter 1", "index 0", "index 1", "lib 0", "lib 1", "new 0", "new 1", "new 2", "op 0", "op 1", "own 0", "preset 0", "preset 1", "protoOf 0", "putElem 0", "putElem 1", "relink 0", "relink 1", "set 0", "set 1", "setIndex 0", "setIndex 1", "setIndex 2", "setter 0", "setter 1", "shrink 0", "spread 0", "spread 1", "super 0", "super 1", "super 2", "target 0", "throw 0", "update 0", "update 1", "values 0"]),
      ...same("a goal at a place that is never written", answer(source, asking, Infinity, accepts).fault, "the lowering asks about the variable lost at 3:1, and never writes to it")];
  },
  "a lowering that takes a place for another function's"() {
    const { source, made } = lowered(ALL), { fns, home } = made.program, never = fns.findIndex((f) => f.name === "never"), accepts = (): Verdict => ({ accepted: true, proved: [], refused: [] });
    const { runs } = answer(source, made, Infinity, accepts).proof, used = new Set(fns.flatMap((fn, f) => (runs(f) ? fn.code.flatMap((i) => [...sources(i), target(i) ?? []].flat()) : [])));
    const unsaid = [...used].filter((q) => !answer(source, { ...made, program: { ...made.program, home: home.with(q, never) } }, Infinity, accepts).fault?.startsWith("the lowering uses a place of another function ("));
    return [...(used.size > 80 ? [] : [`only ${used.size} places are used`]), ...unsaid.map((q) => `nothing is said of place ${q}, ${made.places[q]!.kind} ${made.places[q]!.name}`)];
  },
  "what there is no rule for"() {
    const whys = (text: string): string[] => { const { source, made } = lowered(text); return answer(source, made).gaps.map((g) => `${position(g.node)} ${g.why}`); };
    const cases: [string, ...string[]][] = [
      // (in the order of the text, whatever runs first)
      ["const f = (): any => { import(\"x\"); }; void delete f(); f();", "1:24 import() of what may be a module of the program's or of Node's", "1:45 deleting something else than a property"],
      ["import a = b.c;", "1:1 ImportEqualsDeclaration"], ["let a: any; ({ m() { } } = a);", "1:16 MethodDeclaration in a pattern"], ["let a: any; for (const of a) { }", "1:13 a loop without a variable"],
      ["let a: any; [a + 1] = [];", "1:14 an assignment to BinaryExpression"], ["async function* f(x = yield 1): any { } f();", "1:23 yield outside of a generator"], ["function* f(x = yield 1): any { } f();", "1:17 yield outside of a generator"], ["function f(): void { for await (const x of [1]) void x; } f();", "1:22 for await outside of an async function"],
      ["void { #x: 1 };", "1:8 a private name in an object literal"],
      // (where an error stands: at the smallest thing that has it in it, as the `if` its `else`)
      ["let a = ;", "1:1 what TypeScript calls an error: Expression expected.", "1:8 , which the program does not declare"], ["if (1) 2 else 3", "1:1 what TypeScript calls an error: ';' expected."], ["1; void (2", "1:1 what TypeScript calls an error: ')' expected."], ["const b = 1; { let c; let c; }", "1:20 what TypeScript calls an error: Cannot redeclare block-scoped variable 'c'.", "1:27 what TypeScript calls an error: Cannot redeclare block-scoped variable 'c'."],
    ];
    return cases.flatMap(([text, ...want]) => same(text, whys(text), want));
  },
  "a text that names a symbol of the library's, among very many"() {
    // (where there are so many each is any text, but for these)
    const { source, made } = lowered(`const s: any = Symbol("x"), all = [${Array.from({ length: 1100 }, (_, i) => `"t${i}"`).join()}, "toPrimitive"];\nfor (const k of all) void s.constructor[k];`), r = answer(source, made);
    return same("it is found", r.gaps.map((g) => `${position(g.node)} ${g.why}`), ["2:27 the library's symbol toPrimitive"]);
  },
  "the functions that are written"() {
    // (each once, however many classes run a constructor, and however many ways lead there)
    const { made } = lowered(`class A { constructor(x: any) { void x; } }
class B extends A { constructor(x: any) { if (x) super(1); else super(2); } }
class C extends B { constructor(x: any) { if (x) super(1); else super(2); } }
const f = function () { }, g = function named() { }, h = { m() { } }; void [f, g, h, new C(1)];`);
    return same("the functions", made.program.fns.map((f) => f.name), ["(module)", "A.(fields)", "A.constructor", "B.(fields)", "B.constructor", "C.(fields)", "C.constructor", "(function)", "named", "m"]);
  },
  "the calls of one function, when there are many"() {
    // (all of a small function's are told apart, and of a large one's a few: the others are each given what all of them are)
    const answered = (body: string): unknown => {
      const { source, made } = lowered(`class A { }\nclass B { }\nfunction f(x: any): any { ${body} return x; }\n${Array.from({ length: 60 }, (_, i) => `const v${i}: ${"AB"[i % 2]} = f(new ${"AB"[i % 2]}());`).join("\n")}`), { status, fault } = answer(source, made);
      return [status, fault ?? null];
    };
    return [...same("a small one's", answered(""), ["proved", null]), ...same("a large one's", answered("void (1 + 1); ".repeat(400)), ["open", null])];
  },
  "the functions of the library's of which more is known"() {
    // (whoever has a rule under a name of its own: a program must not put something else there unseen)
    const holders = [libraryCalls, nodeCalls, libraryConstants, nodeConstants, borrowed].flatMap((m) => [...m.keys()].filter((path) => path.includes(".")).map((path) => path.slice(0, path.lastIndexOf("."))));
    return [...new Set([...libraryNews.keys(), ...nodeNews.keys(), ...holders])].filter((path) => kindThere(path) === "function" && !isKnown(path)).map((path) => `${path} is one like any other`);
  },
  "what the program puts on a function of the library's"() {
    // (each way alone: another would say the same of all of them. `5` is nothing that has to have gone out)
    const ways = ["xs.push.held = 5;", "xs.push[k] = 5;", "xs.push.held |= 5;", "Object.assign(xs.push, { held: 5 });", "Object.setPrototypeOf(xs.push, { held: 5 });",
      "Object.defineProperty(xs.push, 'held', { value: 5 });", "Object.defineProperty(xs.push, k, { value: 5 });",
      "Object.defineProperty(xs.push, 'held', { get(): any { return 5; } });", "Object.defineProperty(xs.push, k, { get(): any { return 5; } });",
      "Reflect.set({ }, 'held', 5, xs.push);", "on.call(xs.push, 'x', on);",
      "Reflect.apply(on, xs.push, ['x', on]);", "on.bind(xs.push)('x', on);", "[1].forEach(on, xs.push);",
      ...["call(Array.prototype.push, 'x', on)", "apply(Array.prototype.push, ['x', on])", "bind(Array.prototype.push)('x', on)"].map((k) => `EventEmitter.prototype.on.${k};`)];
    return ["void k;", ...ways].flatMap((way, i) => {
      const { program, source } = load("parts.ts", `import { EventEmitter } from "node:events";\nclass A { a: any = 1; }\nconst xs: any = [1], k: any = ["he", "ld"].join(""), on: any = EventEmitter.prototype.on;\n${way}\nconst x: A | undefined = (Array.prototype.push as any).held;\nvoid x;\n`);
      return same(way, checkSource(program, source).goals.at(-1)?.verdict, i ? "open" : "proved");
    });
  },
  "what the recorder calls what it sees"() {
    // (what a generator of the program's gives is no generator of Node's, and of two methods with one name the second is there. The
    //  certificate has both, and one that said the less would pass)
    const { source, made } = lowered(`const k: any = "m", has: any = { *gives(): any { yield 1; } };
function* gives(): any { yield 1; }
const two: any = { [k](): any { return 1; }, m(): any { return 2; } };
class Two { [k](): any { return 1; } m(): any { return 2; } }
void [gives(), has.gives(), two.m, (new Two() as any).m];`), text = (at: string): string => source.text.slice(...at.split(":").map(Number) as [number, number]).trim();
    const last = source.statements.at(-1)!.getStart(source), seen = record(answer(source, made)).stood.filter(([spot]) => spot.startsWith("value ") && Number(spot.slice(6).split(":")[0]) > last);
    return ["gives()", "has.gives()", "two.m", "(new Two() as any).m"].flatMap((e, i) => same(e, seen.filter(([spot]) => text(spot.slice(6)) === e).map(([, [kind, of]]) => [kind, /^\d/.test(String(of)) ? text(String(of)) : of]), [i < 2 ? ["inst", GENERATOR] : ["fn", "m(): any { return 2; }"]]));
  },
  "what a run shows that a certificate leaves out"() {
    const told = (text: string, says: (v: AVal) => AVal[]): string[] => {
      const { program, source } = load("parts.ts", text), r = checkSource(program, source), seen = record(r), at = (q: number): Held[] => r.proof.at(q).flatMap((h) => says(h.value).map((value) => ({ ...h, value })));
      // (the comparison looks a value up by its number in the certificate, also those that a list holds)
      const cert = { ...r.proof.cert, vals: r.proof.cert.vals.map((v) => says(v)[0] ?? v) };
      return [...same("as it is", [r.status, compare(r, seen)], ["proved", []]), ...compare({ ...r, proof: { ...r.proof, at, cert } }, seen).map((m) => `${m.where} was ${m.seen}`)];
    };
    // (what the library has once for all of a program is not just something from outside: what is put there others find. And a function of
    //  the library's that is known may have been given something as one from outside)
    const own = ["Buffer", "Function", "Reflect", "Math", "numbers.prototype", "Object.getPrototypeOf(numbers)", "Object.getPrototypeOf(numbers.prototype)", "Object.getPrototypeOf([])", "Object.getPrototypeOf({ })"];
    const shared = told(`const numbers: any = Uint8Array;\nvoid [${own.join(", ")}];\n`, (v) => [v[0] === "shared" ? ["outside"] : v]);
    const known = ["Map.prototype.get", "Object.keys", "Object.assign", "parseInt"], put = told(`const xs: any = [1]; xs.pop.held = 1;\nvoid [${known.join(", ")}];\n`, (v) => (v[0] === "outside" ? [] : [v]));
    const without = (all: string[], seen: string[], was: string): string[] => all.filter((e) => !seen.some((m) => m.startsWith(`\`${e}\` was ${was}`)));
    return [...same("the library's own", without(own, shared, "one of the library's own things"), []), ...same("known functions", without(known, put, "the function "), []), ...same("in all", [shared.length, put.length], [23, 5])];
  },
  "the program that records"() {
    const { source, made } = lowered(`class A { a: any = { x: [1] }; "m n"(x: any): any { x.push(1); return x.slice(); } }\nconst f = (y: any): any => [y];\nf(new A()["m n"]([2]));\n`);
    return same("its text", instrument(answer(source, made)).text.split("\n"), [
      `import { $S as $S, $F as $F, $G as $G, $B as $B, $C as $C, $D as $D, $K as $K, $M as $M, $N as $N, $O as $O, $Q as $Q, $T as $T, $X as $X, $Y as $Y, $Z as $Z } from "./recorder.mjs";`,
      `class A {`,
      `    static { $C("0:84", this, [["m n", "30:82", "value"]], []); }`,
      `    a = $S(2, $M("obj", "18:29", { x: $S(1, $M("arr", "23:27", [$S(0, 1)])) }, []));`,
      `    "m n"(x) { $S(3, this); $S(4, x); $S(7, $S(5, x).push($S(6, 1))); return $S(9, $M("arr", "69:79", $O("69:79", $S(8, x)).slice())); }`,
      `}`,
      `const f = $F("94:115", (y) => { $S(10, y); return $S(12, $M("arr", "111:115", [$S(11, y)])); }, "f");`,
      `$S(19, $S(13, f)($S(18, $S(15, $N("119:126", new ($S(14, A))()))["m n"]($S(17, $M("arr", "134:137", [$S(16, 2)]))))));`,
      ``]);
  },
  "what is said where there is no answer"() {
    const { source, made } = lowered(REFUSED), r = answer(source, made), gap = r.gaps[0]!, gaps = (n: number): string[] => report("p", { ...r, gaps: Array.from({ length: n }, () => gap) }).split("\n");
    const line = "  2:1  no rule for ImportEqualsDeclaration";
    return [
      ...same("one", gaps(1), ["p: cannot tell", line]), ...same("twenty", gaps(20), ["p: cannot tell", ...Array.from({ length: 20 }, () => line)]),
      ...same("more", gaps(23), ["p: cannot tell", ...Array.from({ length: 20 }, () => line), "  and 3 more"]),
      ...same("a fault", report("p", { ...r, gaps: [], fault: "nothing works" }), "p: cannot tell\n  a fault of touchstone: nothing works"),
      ...same("the same as JSON", json("p", { ...r, fault: "nothing works" }), { file: "p", status: "cannot tell", fault: "nothing works", gaps: [{ at: "2:1", why: "ImportEqualsDeclaration" }], causes: 0, goals: [] }),
    ];
  },
  "which goal stands for others"() {
    const told = (of: [number, number?][]): string => causes({ goals: of.map(([id, after]) => ({ id, after, verdict: "open", strays: [] })) } as unknown as Result).map((c) => [c.goal.id, ...c.rest.map((g) => g.id)].join("<")).join(" ");
    const cases: [[number, number?][], string][] = [[[[1], [2, 1], [3, 2]], "1<2<3"], [[[1, 2], [2, 1]], "1<2"], [[[3, 1], [1, 2], [2, 1]], "1<3<2"], [[[5, 4], [4, 3], [3, 5], [9, 5], [7]], "3<5<4<9 7"], [[[2, 2]], "2"], [[[6, 99]], "6"],
      [[[8], [1], [2, 1], [3], [4, 3]], "1<2 3<4 8"],
      [[[1, 5], [3], [4, 3], [5]], "3<4 5<1"]];
    return cases.flatMap(([of, want]) => same(JSON.stringify(of), told(of), want));
  },
  "two texts"() {
    const js = (t: string): ts.SourceFile => ts.createSourceFile("a.js", t, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS);
    const first = (a: string, b: string): string | undefined => unlike(js(a), js(b))?.getText();
    const cases: [string, string, string?][] = [
      ["a", "a"], ["(a)", "a"], ["a", "((a))"], ["a;;", "a;"], ["a; export { }", "a"], ["class A { ; }", "class A { }"], ["f(a) // b", "f ( a )"], ["'a'", "\"a\""], ["1_0", "10"],
      ["a", "b", "a"], ["1", "2", "1"], ["'a'", "'b'", "'a'"], ["/a/", "/b/", "/a/"], ["`a`", "`b`", "`a`"], ["`a${x}`", "`b${x}`", "`a${"], ["`${x}a${y}`", "`${x}b${y}`", "}a${"], ["`${x}a`", "`${x}b`", "}a`"],
      ["class A { #a }", "class A { #b }", "#a"], ["-a", "+a", "-a"], ["a++", "a--", "a++"], ["++a", "--a", "++a"], ["let a", "const a", "let a"], ["var a", "let a", "var a"],
      ["a + b", "a - b", "+"], ["f(a)", "new f(a)", "f(a)"], ["f(a, b)", "f(a)", "b"], ["f(a)", "f(a, b)", "f(a)"], ["a; b", "a", "b"], ["a;", "a; b", ""], ["a = b\n(c)", "a = b; (c)", "b\n(c)"],
      ["export { } from 'a'", "", "export { } from 'a'"], ["export * from 'a'", "", "export * from 'a'"], ["export { a }", "", "export { a }"], ["import 'a'", "", "import 'a'"],
    ];
    return cases.flatMap(([a, b, want]) => same(`${a} and ${b}`, first(a, b) ?? null, want ?? null));
  },
  // (what TypeScript's declarations do not have is an `any`, and nobody would be asked for what comes of it)
  "the types of the library's functions"() {
    const symbols = new Map([...SYMBOLS].map(([s, k]) => [k, `[Symbol.${s}]`])), of = (k: string): string => symbols.get(k) ?? `.${k}`, things: Record<string, string> = { [EACH]: "new Map<number, number>().keys()", [HELPER]: "new Map<number, number>().keys().map((x) => x)", [GENERATOR]: "(function* (): Generator<number, number, number> { return 1; })()", [ASYNC_GENERATOR]: "(async function* (): AsyncGenerator<number, number, number> { return 1; })()", [PROMISE]: "Promise.resolve(1)" };
    // (these four give primitives and the last gives nothing. TypeScript 5.9 has no declaration for them)
    const old = new Set(["getYear", "setYear", "toGMTString", "RegExp.escape", "Error.captureStackTrace"]);
    const uses = [...[...arrayCalls.keys()].map((k) => `([] as number[])${of(k)}`), ...[...libraryClasses].flatMap(([name, c]) => c.methods.flatMap(([ks]) => ks.filter((k) => !old.has(k)).map((k) => `${things[name] ?? `(null! as ${name}${/Map/.test(name) ? "<any, any>" : /Set/.test(name) ? "<any>" : ""})`}${of(k)}`))), ...[...libraryCalls.keys()].filter((k) => !old.has(k)), ...[...libraryConstants.keys()].map((k) => k.replace(/\.(?![\w$]+$)(.+)$/, (_, name: string) => `[${JSON.stringify(name)}]`)), ...libraryNews.keys()];
    const { program, source } = load("typed.ts", uses.map((u) => `void (${u});`).join("\n"));
    return [...same("many", uses.length > 150, true), ...program.getSemanticDiagnostics(source).map((d) => `${uses[source.getLineAndCharacterOfPosition(d.start!).line]}: ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`)];
  },
  "Node's translations"() {
    const warn = process.emitWarning, is = (text: string, mode: "strip" | "transform"): string | null => nodes(text, mode)?.trim().split("\n")[0] ?? null;
    return [...same("types blanked out", is("const a: B = 1;", "strip"), "const a    = 1;"), ...same("an enum has none to blank out", is("enum E { a }", "strip"), null),
      ...same("an enum translated", /^(var|let) E/.test(is("enum E { a }", "transform") ?? ""), true), ...same("no program", is("const const", "transform"), null), ...same("what warns is put back", process.emitWarning === warn, true)];
  },
  // (the lowering writes no such thing: what the program puts on the library's functions and classes has places of its own)
  "an accessor on what is the library's"() {
    const gaps = (makes: Makes, first: Instr[], library = false): number => {
      const c = { name: "C", parent: null, members: [], init: null, ctor: null, once: true, outside: false, born: [], ...(library && { library }) } as Class;
      const code: Instr[] = [["fn", 1, 1], ...first, ["getter", 2, "k", 1]], fn = (name: string, self: number, ret: number, code: Instr[], makes: Makes): Fn => ({ name, self, params: [], rest: null, ret, code, makes });
      return prove({ fns: [fn("module", 0, 7, code, "nothing"), fn("f", 5, 6, [], makes)], classes: [c], home: [0, 0, 0, 0, 0, 1, 1, 0, 0], hint: [], out: 3, kept: 4, given: 3, shapes: [[]], types: [["any"]] }).gaps.length;
    };
    const itself: Instr[] = [["copy", 2, 1]], ofClass: Instr[] = [["cls", 8, 0, null], ["get", 2, 8, "prototype"]];
    return [...same("the program's function", gaps("nothing", itself), 0), ...same("the library's", gaps("library", itself), 1), ...same("the prototype of the program's class", gaps("nothing", ofClass), 0), ...same("of the library's", gaps("nothing", ofClass, true), 1)];
  },
  "what an array keeps beside what it has"() {
    const names = [...Object.getOwnPropertyNames(Array.prototype), ...Object.getOwnPropertyNames(Object.prototype)];
    return [...same("under a name of its own", names.filter((k) => arrayKeeps(k)), []), ...same("under others", ["0", "k", "first"].map(arrayKeeps), [true, true, true])];
  },
  "which imports stay"() {
    const uses = ["f();", "new f();", "f.k;", "g(f);", "const o = { k: f };", "const o = { f };", "export { f };", "export { f as g };", "export default f;", "type T = f;", "type T = typeof f;", "let x: f;", "let x: f.g;", "let x = y as f;", "let x = f as any;",
      "class C extends f { }", "class C extends f.g { }", "class C extends h<f> { }", "class C implements f { }", "interface I extends f { }", "declare class C extends f { }", "declare const x: f;", "declare function h(x?: typeof f): void;", "function h(f: any) { f(); }", "{ const f = 1; g(f); }",
      "function h(f: any) { } f;", "`${f}`;", "f`a`;", "[f];", "[...f];", "f!;", "f!.k;", "(f);", "f ? 1 : 2;", "-f;", "typeof f;", "if (f) { }", "switch (1) { case f: }", "g.f;", "({ f: 1 });", "f: for (;;) break f;", "import g = f;", "import g = f.h;", "export import g = f.h;", "export = f;",
      "namespace N { export const x = f; }", "declare namespace N { const x: f; }", "enum E { a = f }", "function h(x = f) { }", "function h(): f { return 1 as any; }", "const { f: g } = h;", "const { [f]: g } = h;", "class C { [f] = 1; }", "class C { k = f; }", "class C { declare k: f; }",
      "abstract class C { abstract k: f; }", "h satisfies f;", "h<f>();", "x is f;", "function h(x: any): x is f { return true; }", "function h(x: any): asserts x is f { }", "for (const x of f) { }", "f++;", "f = 1;", "delete f.k;", "if (false) f();", "return;", "function h() { return; f(); }", "@f class C { }", "class C { @f k = 1; }", ""];
    const heads = ['import { f } from "./x";', 'import f from "./x";', 'import * as f from "./x";', 'import { g as f } from "./x";', 'import { type f } from "./x";', 'import type { f } from "./x";', 'import { type f, other } from "./x";', 'import h, { f } from "./x";', 'import { } from "./x";', 'import "./x";',
      'export { f } from "./x";', 'export { type f } from "./x";', 'export { type f, g } from "./x";', 'export type { f } from "./x";', 'export * from "./x";', 'export * as f from "./x";', 'export type * from "./x";', 'export { } from "./x";'];
    const wrong: string[] = [];
    let clear = 0, stay = 0;
    for (const head of heads) for (const use of uses) {
      const text = `${head}\n${use}\n`, host = ts.createCompilerHost({}), file = ts.createSourceFile("kept.ts", text, ts.ScriptTarget.ESNext, true);
      host.getSourceFile = (f) => (f === "kept.ts" ? file : undefined);
      const checker = ts.createProgram({ rootNames: ["kept.ts"], options: { noLib: true, noResolve: true }, host }).getTypeChecker(), s = file.statements[0] as ts.ImportDeclaration, is = clearly(s, checker, () => readIn(file));
      if (is === undefined) continue;
      clear++;
      if (is) stay++;
      if (is !== kept(file).has(s)) wrong.push(`${text.replace("\n", " ").trim()}: ${is}`);
    }
    // (of two that name one module TypeScript leaves out the one of which nothing is used)
    const two = ts.createSourceFile("two.ts", 'import { f } from "./x";\nimport { g } from "./x";\nimport { h } from "./x";\ng();\n', ts.ScriptTarget.ESNext, true), stays = kept(two);
    return [...wrong, ...same("many are clear", clear > 900 && stay > 300, true), ...same("of one module", two.statements.slice(0, 3).map((s) => stays.has(s)), [false, true, false])];
  },
  "tsconfig.json and library mode"() {
    const dir = mkdtempSync(join(tmpdir(), "touchstone-tsconfig-"));
    try {
      mkdirSync(join(dir, "src/util"), { recursive: true });
      writeFileSync(join(dir, "tsconfig.json"), JSON.stringify({
        compilerOptions: { strict: false, target: "es2015", lib: ["es2015"], noUncheckedIndexedAccess: true, ofAnotherTypeScript: true, baseUrl: ".", paths: { "@util/*": ["src/util/*"] } },
        include: ["src/**/*.ts"],
      }));
      writeFileSync(join(dir, "src/util/math.ts"), "export function add(a: number, b: number): number { return a + b; }\nexport function bad(): string { return 42 as any; }\n");
      writeFileSync(join(dir, "src/index.ts"), 'import { add, bad } from "@util/math";\nexport { add, bad };\nexport class Box {\n  v: number;\n  constructor(v: number) { this.v = v; }\n  get value(): number { return this.v; }\n  oops(): string { return this.v as any; }\n}\nexport default (x: number): number => x + 1;\n');
      const entry = join(dir, "src/index.ts");
      const normal = check(entry), lib = check(entry, Infinity, { library: true });
      const explicit = check(entry, Infinity, { library: true }, { tsconfig: join(dir, "tsconfig.json") });
      const single = load("lib.ts", "export function ok(x: number): number { return x + 1; }\nexport function broken(x: number): string { return x as any; }\n");
      const sLib = checkSource(single.program, single.source, Infinity, { library: true });
      // (what would make the types say less is not taken)
      const ours = compilerOptions("lib.ts", false), taken = compilerOptions(entry);
      return [
        ...same("what is taken of a tsconfig", [taken.strict, taken.target, taken.lib, taken.noUncheckedIndexedAccess], [ours.strict, ours.target, ours.lib, true]),
        ...same("normal unreached", [normal.status, normal.goals.filter((g) => g.verdict === "unreached").length > 10], ["proved", true]),
        ...same("library catches exported bugs", [lib.status, lib.goals.filter((g) => g.verdict === "unreached").length, lib.goals.filter((g) => g.verdict === "open").length], ["open", 0, 4]),
        ...same("explicit tsconfig matches", [explicit.status, explicit.goals.filter((g) => g.verdict === "open").length], ["open", 4]),
        ...same("single-file library mode", [sLib.status, sLib.goals.filter((g) => g.verdict === "unreached").length, sLib.goals.filter((g) => g.verdict === "open").length], ["open", 0, 2]),
      ];
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  },
  "decorators as they were"() {
    const dir = mkdtempSync(join(tmpdir(), "touchstone-decorators-"));
    try {
      // (a tsconfig.json is read once)
      const of = (experimentalDecorators: boolean): unknown => {
        const at = join(dir, String(experimentalDecorators)), entry = join(at, "index.ts");
        mkdirSync(at);
        writeFileSync(join(at, "tsconfig.json"), JSON.stringify({ compilerOptions: { experimentalDecorators } }));
        writeFileSync(entry, "const none = (_v: any, _c?: any): any => undefined;\nclass A { @none m(): number { return 1; } }\nvoid new A().m();\n");
        const r = check(entry);
        return [r.status, r.gaps.map((g) => g.why)];
      };
      return [...same("the language's", of(false), ["proved", []]), ...same("the others", of(true), ["cannot tell", ["decorators as they were before the language had them (`experimentalDecorators`)"]])];
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  },
  "fields as they were"() {
    const dir = mkdtempSync(join(tmpdir(), "touchstone-fields-")), none = "a field as it was before the language had them (`useDefineForClassFields`)";
    try {
      const of = (text: string, options: object, i: number): boolean => {
        const at = join(dir, String(i)), entry = join(at, "index.ts");
        mkdirSync(at);
        writeFileSync(join(at, "tsconfig.json"), JSON.stringify({ compilerOptions: options }));
        writeFileSync(entry, `${text}\nexport { };\n`);
        const r = check(entry);
        return r.status === "cannot tell" && r.gaps.every((g) => g.why === none);
      };
      const setter = "class A { n: any = 0; set x(v: any) { this.n = v; } static set y(v: any) { } }\n", old = { target: "es2020" };
      const programs: [text: string, options: object, otherwise: boolean][] = [
        [`${setter}class B extends A { x: any = 1; }\nnew B();`, old, true], [`${setter}class B extends A { static y: any = 1; }\nnew B();`, old, true], [`${setter}class B extends A { z: any = 1; static n = 1; }\nnew B();`, old, false],
        [`${setter}class B extends A { x: any = 1; }\nnew B();`, { target: "es2022" }, false], [`${setter}class B extends A { x: any = 1; }\nnew B();`, { target: "es2022", useDefineForClassFields: false }, true],
        [`${setter}class B extends A { x: any = 1; }\nnew B();`, { target: "es2020", useDefineForClassFields: true }, false], [`${setter}class B extends A { x: any = 1; }\nnew B();`, {}, true], [`${setter}class C { x: any = 1; }\nnew C();`, old, false],
        ["class A { x: any = 1; static y: any = 1; z: any; }\nclass B extends A { x: any; }\nnew B();", old, true], ["class A { x: any = 1; static y: any = 1; }\nclass B extends A { static y: any; }\nnew B();", old, true],
        ["class A { x: any = 1; static y: any = 1; }\nclass B extends A { y: any; static x: any; }\nnew B();", old, false], ["class A { x: any = 1; }\nclass B extends (A as any) { x: any; }\nnew B();", old, true],
        ["class A { y: any = [this.x]; constructor(private x: any) { } }\nnew A(1);", old, true], ["class A { y: any = () => this.x; z: any = 1; static k: any = this; constructor(private x: any) { } }\nnew A(1);", old, false],
        ["class A { x: any = 1; y: any = this.x; constructor(x: any) { this.y = x; } }\nnew A(1);", old, false],
      ];
      return programs.flatMap(([text, options, otherwise], i) => same(`${JSON.stringify(options)} ${text}`, of(text, options, i), otherwise));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  },
  // (one that has found out that it looks too often has thrown away what was left to do: no more values make up for that)
  "a search that is given up"() {
    const { made } = lowered(ALL), refused: number[] = [];
    let given = 0;
    for (let first = 0; first < 400; first += 10) {
      const proof = prove(made.program, { library: made.library, apart: made.apart, looks: [first, 1] });
      if (proof.way > 0) given++;
      if (!ask(made.program, [], proof.cert).accepted) refused.push(first);
    }
    return [...same("what the kernel refuses", refused, []), ...same("some are given up", given > 0, true)];
  },
  // (each list gives new ones, and each of those: told apart three times over they are many more than told apart once)
  "a list that gives lists, where there is little room"() {
    const { program, source } = load("parts.ts", `export class List<T = unknown> {
  readonly items: T[] = [];
  push(x: T): this { this.items.push(x); return this; }
  forEach(f: (x: T, all: this) => void): void { for (const x of this.items) f(x, this); }
  map<R>(f: (x: T, all: this) => R): List<R> { const all = new List<R>(); this.forEach((x) => { all.push(f(x, this)); }); return all; }
  only(f: (x: T) => boolean): List<T> { const all = new List<T>(); this.forEach((x) => { if (f(x)) all.push(x); }); return all; }
  reversed(): List<T> { const all = new List<T>(); for (const x of this.items.slice().reverse()) all.push(x); return all; }
  joined(other: List<T>): List<T> { const all = this.only(() => true); other.forEach((x) => { all.push(x); }); return all; }
}`), made = lower(program, source, { library: true }), { way, finished, cert } = prove(made.program, { library: made.library, apart: made.apart, room: 12_000 });
    return [...same("which way it takes", way, 1), ...same("it comes to an end", finished && ask(made.program, [], cert).accepted, true)];
  },
  // (each does so for the whole program, so that each needs a program of its own)
  "a program that changes what a function is called"() {
    const says = (text: string): string => { const { program, source } = load("parts.ts", `const f: any = (): number => 1; ${text} const name: string = f.name; const size: number = f.length; void name; void size;`); return checkSource(program, source).goals.slice(-2).map((g) => g.verdict).join(); };
    return Object.entries({
      "": "proved,proved", "class C { static nam = 1; } void C;": "proved,proved", "class C { name = 1; length = 2; } void C;": "proved,proved",
      "class C { static name: any = 1; } void C;": "open,proved", "class C { static length: any = 1; } void C;": "proved,open", "class C { static get length(): any { return 1; } } void C;": "proved,open",
      "const k: string = [1].join(); class C { static [k]: any = 1; } void C;": "open,open", "delete f.name;": "open,proved", "delete f.length;": "proved,open", "const k: string = [1].join(); delete f[k];": "open,open",
      "Object.defineProperty(f, 'name', { value: 1 });": "open,proved", "Reflect.defineProperty(f, 'length', { value: '' });": "proved,open", "Object.defineProperties(f, { length: { value: '' } });": "open,open",
      "const k: string = [1].join(); Object.defineProperty(f, k, { value: 1 });": "open,open", "const by = Object.defineProperty; by(f, 'name', { value: 1 });": "open,open",
    }).flatMap(([text, want]) => same(text, says(text), want));
  },
  "kernel wellFormed check"() {
    const { made } = lowered(`function f(x: number): number { return x + 1; }\nfunction g(): number { return 0; }\nconsole.log(f(1));\n`);
    const proof = prove(made.program, { library: made.library, apart: made.apart });
    const good = ask(made.program, [], proof.cert);
    const gFn = made.program.fns.findIndex((fn) => fn.name === "g");
    const badProg = { ...made.program, home: made.program.home.with(made.program.fns[0]!.self, gFn) };
    const badProof = prove(badProg, { library: made.library, apart: made.apart });
    const bad = ask(badProg, [], badProof.cert);
    return [
      ...same("valid program is wellFormed", [good.accepted, good.wellFormed], [true, true]),
      ...same("mis-homed place fails wellFormed", [bad.accepted, bad.wellFormed], [true, false]),
    ];
  },
  "what random classes are born with"() { return wrongBorn(); },
  "what random classes have themselves from their beginning on"() { return wrongStatics(); },
  "what random things are given before anybody can look"() { return wrongSoon(); },
  "how control goes through random functions"() { return wrongWays(); },
  "what is run at once"() { return wrongActs(0, 5); },
  "what is run at once beside a request"() { return wrongActs(1, 5); },
  "what is run at once beside a promise"() { return wrongActs(2, 5); },
  "what is run at once beside a timer"() { return wrongActs(3, 5); },
  "what is run at once beside a listener"() { return wrongActs(4, 5); },
  "what random programs do later"() { return wrongWaiting(); },
  "what tests say of random values"() { return wrongNarrowed("values"); },
  "what tests say of random indices"() { return wrongNarrowed("indices"); },
  "what tests say of random texts"() { return wrongNarrowed("texts"); },
  "what random calls leave of what was tested"() { return wrongNarrowed("calls"); },
  "what random objects have under another name"() { return wrongNarrowed("objects"); },
  "what random programs know of an index"() { return wrongNarrowed("near"); },
  "what random programs know of the index beside another"() { return wrongNarrowed("steps"); },
  "what random programs know of an index with something taken from it"() { return wrongNarrowed("less"); },
  "what random programs know of an index that the library hands over"() { return wrongNarrowed("told"); },
  "what random programs know of a list that is as long as another one"() { return wrongNarrowed("alike"); },
  "what random programs know of a list that stands in another one"() { return wrongNarrowed("nested"); },
  "what random programs know of an index that is worked out"() { return wrongNarrowed("ranges"); },
  "what random programs do to one thing while another is read"() { return wrongNarrowed("elsewhere"); },
  "what random programs do by a function that is handed over while something is read"() { return wrongNarrowed("carried"); },
  "what random programs do in another order"() { return wrongNarrowed("order"); },
  "what random objects have two steps down"() { return wrongNarrowed("deep"); },
  "what random programs know of a length"() { return wrongNarrowed("lengths"); },
  "what random programs know of a length two steps down"() { return wrongNarrowed("along"); },
  "what random accessors keep in another object"() { return wrongNarrowed("held"); },
  "what random methods write that only the object chooses"() { return wrongNarrowed("sent"); },
  "what is known of random variables that other functions assign"() { return wrongNarrowed("others"); },
  "what random programs know past a `?.`"() { return wrongNarrowed("past"); },
  "what is known of random properties whose names variables say"() { return wrongNarrowed("keys"); },
  "what is known of random properties that have been asked for"() { return wrongNarrowed("owned"); },
  "what is known of random things that other functions swap"() { return wrongNarrowed("swapped"); },
  "what a random function reads of a variable that has been assigned"() { return wrongNarrowed("settled"); },
  "what is known of what random maps have for a key"() { return wrongNarrowed("maps"); },
  "what is known by the answers that random constants keep"() { return wrongNarrowed("answers"); },
  "what is known of what random functions choose"() { return wrongNarrowed("chosen"); },
  "what is known of random truth values"() { return wrongNarrowed("truths"); },
  "what is known of random things that are taken apart"() { return wrongNarrowed("taken"); },
  "what is found in random texts of JSON"() { return wrongNarrowed("parsed"); },
  "what the tags of random texts of JSON say once others are given"() { return wrongNarrowed("tagged"); },
  "what is asked of each element of the lists in random texts of JSON"() { return wrongNarrowed("listed"); },
  "what random programs copy, swap and go through"() { return wrongNarrowed("copied"); },
  "what random modules find in what they are handed as `any`"() { return wrongHanded(); },
  "what random modules find in what callers hand back to them out of JSON"() { return wrongHanded(1, 60, true); },
  "what random modules find in JSON that callers store into"() { return wrongGiven(); },
  "what random modules find under the names that they have listed"() { return wrongNames(); },
  "what random programs find in a list, a set or among the names of an object"() { return wrongFound(); },
  "what is known of random private names"() { return wrongNarrowed("hidden"); },
  "what is done with a random library"() { return wrongTheirs(); },
  "what random types ask of random values"() { return wrongTypes(); },
  ...Object.fromEntries(Array.from({ length: PARTS }, (_, k) => [`what is given back as another type (${k})`, () => wrongRetyped(k)])),
  "array-returning helper split"() {
    const { made } = lowered(`function cow(xs: number[]): number[] { for (const x of xs) void x; return xs; }\nfunction plain(x: number): number { return x + 1; }\nconsole.log(cow([1]), plain(1));\n`);
    const cowFn = made.program.fns.findIndex((fn) => fn.name === "cow");
    const plainFn = made.program.fns.findIndex((fn) => fn.name === "plain");
    return [
      ...same("cow splits calls", made.apart.fns.get(cowFn), "calls"),
      ...same("plain does not split calls", made.apart.fns.get(plainFn), undefined),
    ];
  },
  "non-null assertions under --classes"() {
    const { program, source } = load("classes_nn.ts", `class A { a = 1; }\nclass B { b = 2; }\nfunction pick(v: A | undefined): A { if (v === undefined) return new B() as any; return new A(); }\nconst x: A | undefined = Math.random() < 0 ? new A() : undefined;\nconst z: A = pick(x!);\nconsole.log(z);\n`);
    const cls = checkSource(program, source, Infinity, { tested: true, classes: true });
    const all = checkSource(program, source, Infinity, { tested: true });
    return [
      ...same("--classes leaves non-null assertions unchecked so undefined still reaches pick", [cls.status, cls.goals.filter((g) => g.verdict === "tested").length], ["open", 0]),
      ...same("all-types tests non-null assertions", [all.status, all.goals.filter((g) => g.place.kind === "nonnull").length, all.goals.filter((g) => g.verdict === "tested").length], ["proved", 1, 1]),
    ];
  },
  "slot origin groups map and set causes"() {
    const { program, source } = load("slot_origin.ts", `class A { tag = "A"; }\nconst maybe: A | undefined = Math.random() < 0 ? undefined : new A();\nconst m = new Map<string, A>();\nm.set("k", maybe as A);\nfor (const [k, v] of m) { const a: A = v; console.log(k, a); }\nfor (const v of m.values()) { const a: A = v; console.log(a); }\nconst s = new Set<A>();\ns.add(maybe as A);\nfor (const x of s) { const a: A = x; console.log(a); }\n`);
    const r = checkSource(program, source, Infinity);
    const cs = causes(r);
    return [
      ...same("downstream Map and Set loops trace to upstream casts", [r.status, cs.length, r.goals.filter((g) => g.verdict === "open").length], ["open", 3, 9]),
    ];
  },
  // (every kind of place at which a module does not keep to the form in which types can be believed, and beside each what looks like it and is none)
  "the places where the form is not kept"() {
    const { program, source } = load(fileURLToPath(new URL("commands/form/places.ts", import.meta.url)));
    const found = (checked: boolean): string => broken(program.getTypeChecker(), source, checked).map((b) => `${position(b.node)} ${b.kind}`).join(" ");
    const all = "2:57 loosened 3:53 cast 4:40 any 5:48 nonnull 6:98 index 6:106 index 6:115 index 7:22 guard 8:22 unset 9:63 delete 9:107 delete 9:115 loosened 9:128 delete 10:58 hole 10:71 hole 10:86 hole 11:71 shorter 13:45 replaced 13:62 replaced 14:48 prototype 14:80 prototype 14:125 prototype 15:71 writable 16:136 wider 16:140 wider 17:85 called 18:67 assigned 19:67 declared 20:60 any 21:42 cast 24:163 index 24:192 index 24:204 index 24:220 index 24:244 index 25:130 index 25:150 index 25:169 index 25:195 index";
    return [...same("the places", found(false), all), ...same("where an index is asked for", found(true), all.replace(/ \d+:\d+ index/g, ""))];
  },
  // (the same part asked for beside each of five others: what has been found so far is not to be written once more for each of the ways that led there)
  "a part that is asked for again and again"() {
    const either = `(typeof x.of?.s === "string" || typeof x.of?.s === "number")`, names = [..."abcde"];
    const { program, source } = load("again.ts", `interface Named { of: { s: string | number }; ${names.map((k) => `${k}?: { n: number } | undefined;`).join(" ")} }
const isNamed = (x: any): x is Named => typeof x === "object" && x !== null${names.map((k) => `\n  && (x.${k} === undefined ? ${either} : typeof x.${k}?.n === "number" && ${either})`).join("")};
export const named = (x: unknown): Named | undefined => (isNamed(x) ? x : undefined);\n`);
    const many = lower(program, source, { library: true }).program.fns.reduce((n, f) => n + f.code.length, 0);
    return [
      ...same("it is known in the end", checkSource(program, source, Infinity, { library: true }).status, "proved"),
      ...(many < 19_000 ? [] : [`${many} instructions, where 19,000 are more than enough`]),
    ];
  },
  // (a program is looked at again with what nobody calls: the ways that had no room for the part had none for the whole)
  "the way that the search begins with"() {
    const { program, source } = load("begins.ts", `export const kept = (x: number): number => x;\nfunction alone(x: number): number { return x; }\n`), first = lower(program, source, { library: true });
    const kernel = (l: ReturnType<typeof lower>): number => prove(l.program, { library: l.library, apart: l.apart, from: 2 }).way;
    const r = answer(source, first), again = r.again, told = again && answer(source, { ...lower(program, source, { library: true, ...again }), from: 2 });
    return [...same("it begins there", kernel(first), 2), ...same("and with what nobody calls where the last one has ended", [again?.from, told?.proof.way], [0, 2])];
  },
  // (behind each test there are two parts of all that callers hand over, one within the other. What the inner one has is in the outer: to go through both, for each such place, takes six
  //  times as much here, and in a large module more than the search has: then it tells no calls apart any more)
  "parts of a whole that lie in one another"() {
    const ks = Array.from({ length: 7 }, (_, i) => `k${i}`), { program, source } = load("within.ts", `type Named = { kind: string };
export function walk(x: unknown, on: boolean): unknown {
  let o = x as Named;
${ks.map((k) => `  if (o.kind !== "${k}") o = on ? o : (x as Named);`).join("\n")}
  return (o as unknown as Record<string, unknown>)[o as unknown as string];
}
export const all = [${[..."abcdefghij", ...ks].map((k) => `{ kind: "${k}" }`).join(", ")}];\n`);
    const made = lower(program, source, { library: true });
    const { way, size } = prove(made.program, { library: made.library, apart: made.apart });
    return [...same("it goes to the end in the first way", way, 0), ...(size < 8_000 ? [] : [`${size} steps, where 8,000 are more than enough`])];
  },
  // (each method of a `Box<T>` gives a box of something larger, and so does each method of that one: there is no end to the types)
  "types that grow where one bounds a type parameter"() {
    const { program, source } = load("grows.ts", `export interface Box<T> { pair(): Box<[T]>; list(): Box<T[]>; named(): Box<{ is: T }>; readonly note: string }
export const noteOf = <B extends Box<string>>(box: B): string => box.note;
export const more = (one: { readonly note: string }): number => { const noted: { readonly note: string; readonly more?: number } = one; return noted.more ?? 0; };\n`);
    const checker = program.getTypeChecker(), before = program.getTypeCount(), { names } = besides(checker, source, (t) => (t.getSymbol()?.declarations ?? []).some((d) => program.isSourceFileDefaultLibrary(d.getSourceFile())));
    const made = program.getTypeCount() - before;
    return [...same("what is taken for something with more names", [...names.values()].map((ks) => [...ks]), [["more"]]), ...(made < 500 ? [] : [`${made} types are made, where 500 are more than enough`])];
  },
  "library mode allows arbitrary numbers for numeric enums"() {
    const { program, source } = load("lib_enum.ts", `export enum E { A = 0, B = 1 }\nexport function f(x: E): string {\n  switch (x) {\n    case E.A: return "a";\n    case E.B: return "b";\n  }\n}\n`);
    const r = checkSource(program, source, Infinity, { library: true });
    return [
      ...same("external callers may pass non-member numbers so switch fallthrough stays open", [r.status, causes(r).length, r.goals.filter((g) => g.verdict === "open").length, r.goals.filter((g) => g.verdict === "in part").length], ["open", 1, 2, 1]),
    ];
  },
  "an instruction rewritten twice for conditions stays in its tables"() {
    const { program, source } = load(fileURLToPath(new URL("commands/provided/two_operands.ts", import.meta.url)));
    const r = checkSource(program, source, Infinity, { library: true, provided: true });
    const sets = r.lowered.program.fns.flatMap((f) => f.code).filter((i) => i[0] === "setIndex");
    return [...same("both splits", sets.length, 2), ...same("both stay in direct", sets.every((i) => r.lowered.direct.has(i)), true)];
  },
};
