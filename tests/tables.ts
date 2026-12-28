// The tables of kernel/Touchstone/Tables.lean (by the prover's copy, src/tables.ts) against Node: every sort of value,
// and every name that any of the library's objects has.    node tests/tables.ts
//
// A table may say too much. What is looked for is a value that Node gives and the table leaves out, a call that the table
// takes to throw and that does not, and a function of the program that runs where the table says none does.
import { fileURLToPath } from "node:url";
import { SYMBOLS, type AVal, type Fn, type Makes, type Program } from "../src/ir.ts";
import { Tables, mayArr, mayBig, mayEq, mayStr, mayTruthy, mayTypeof, namesElement, plain } from "../src/tables.ts";

/** Runs of the program's own functions. */
let ran = 0;
class A { f: unknown = 1; m(): number { ran++; return 1; } }
class B extends A { override m(): number { ran++; return 2; } n(): number { ran++; return 3; } }
class C { toString(): string { ran++; return "c"; } valueOf(): number { ran++; return 5; } }
class D { ["constructor"](): number { ran++; return 6; } }
class E extends D { }
function own(this: unknown): number { ran++; return 4; }
const arrow = (): number => { ran++; return 5; };
function* some(): Generator<number> { ran++; yield 6; }
const later = async (): Promise<number> => { ran++; return 7; };
async function* each(): AsyncGenerator<number> { ran++; yield 8; }
const bound = own.bind(undefined), itsPrototype = own.prototype as unknown;
/** The program's functions and some that are not its, by what `new` makes of them. */
const FNS: [f: unknown, makes: Makes][] = [[own, "objects"], [A.prototype.m, "nothing"], [B.prototype.m, "nothing"], [B.prototype.n, "nothing"], [C.prototype.toString, "nothing"], [C.prototype.valueOf, "nothing"],
  [D.prototype.constructor, "nothing"], [arrow, "nothing"], [some, "generators"], [bound, "unknown"], [String, "library"], [Object.keys, "library"], [[].push, "library"], [later, "nothing"], [each, "generators"]];
const PROGRAM: Program = {
  fns: FNS.map(([, makes], f): Fn => ({ name: `f${f}`, self: 0, params: [], rest: null, ret: 0, makes, code: [] })),
  home: [],
  hint: [],
  out: 0, kept: 0, given: 0,
  shapes: [[], ["q"]],
  types: [["any"]],
  classes: [
    { name: "A", parent: null, members: [["m", "method", 1]], init: null, ctor: null, once: true, outside: false, born: [] },
    { name: "B", parent: 0, members: [["m", "method", 2], ["n", "method", 3]], init: null, ctor: null, once: true, outside: false, born: [] },
    { name: "C", parent: null, members: [["toString", "method", 4], ["valueOf", "method", 5]], init: null, ctor: null, once: true, outside: false, born: [] },
    { name: "D", parent: null, members: [["constructor", "method", 6]], init: null, ctor: null, once: true, outside: false, born: [] },
    { name: "E", parent: 3, members: [], init: null, ctor: null, once: true, outside: false, born: [] },
  ],
};
const CLASSES = [A, B, C, D, E];
const MADE = new Set<unknown>([...CLASSES, D.prototype, E.prototype, A.prototype, B.prototype, C.prototype, own.prototype, some.prototype, each.prototype, ...FNS.flatMap(([f, makes]) => (makes === "library" ? [] : [f]))]);

const up = (o: object): object => Object.getPrototypeOf(o) as object;
/** Values of every sort, made anew for each question: what is asked may change them. */
const VALUES: [AVal, () => unknown][] = [
  [["undef"], () => undefined], [["null"], () => null],
  [["const", "num", "5"], () => 5], [["const", "num", "0"], () => -0], [["const", "num", "NaN"], () => NaN], [["prim", "num"], () => 1.5], [["prim", "num"], () => -Infinity],
  [["const", "str", "abc"], () => "abc"], [["const", "str", ""], () => ""], [["prim", "str"], () => "12"],
  [["const", "bool", "true"], () => true], [["prim", "bool"], () => false],
  [["const", "big", "0"], () => 0n], [["prim", "big"], () => 7n], [["prim", "sym"], () => Symbol("s")], [["prim", "sym"], () => Symbol.iterator],
  ...[0, 1, 7, 8, 9, 10, 11, 12, 13, 14].map((f): [AVal, () => unknown] => [["fn", f, 0], () => FNS[f]![0]]),
  [["cls", 0], () => A], [["cls", 1], () => B],
  [["inst", 0, 0], () => new A()], [["inst", 1, 0], () => new B()], [["inst", 2, 0], () => new C()], [["inst", 3, 0], () => new D()], [["inst", 4, 0], () => new E()],
  // (one and the same for every question, as a class is)
  [["proto", 0], () => A.prototype], [["proto", 1], () => B.prototype], [["proto", 2], () => C.prototype], [["proto", 3], () => D.prototype], [["proto", 4], () => E.prototype],
  [["obj", 0], () => ({})], [["obj", 0, 1], () => ({ q: 1 })],
  [["arr", 0], () => []], [["arr", 0], () => [1, "x"]], [["arr", 0, 2], () => [1, "x"]], [["arr", 0], () => [, 1]],
  [["nums", 0], () => new Int32Array([3, 1, 2])], [["nums", 0], () => new Float64Array(0)], [["nums", 0], () => Buffer.from("ab")], [["nums", 0], () => new Uint8ClampedArray(new SharedArrayBuffer(4))],
  ...([() => JSON.parse('{"a":[1,{"b":2}],"length":3}'), () => JSON.parse("[1,[2],null]"), () => new Error("e"), () => /a(b)?/g, () => /x/y.exec("x"), () => "a".trim, () => [].push, () => ({}).toString, () => [1].entries(), () => "ab"[Symbol.iterator](), () => new Map([[1, 2]]).values(), () => "ab".matchAll(/./g), () => [].values, () => "a".at] as (() => unknown)[]).map((v): [AVal, () => unknown] => [["outside"], v]),
  ...([Object, Function, Array, String, Number, Symbol, Map, Promise, Object.prototype, Function.prototype, Array.prototype, String.prototype, Number.prototype, Date.prototype, Error.prototype, Promise.prototype, Map.prototype, up([].values()), up(up([].values())), up(some.prototype), Math, JSON, Reflect] as unknown[]).map((v): [AVal, () => unknown] => [["shared"], () => v]),
];
const protos = [Object, Function, Array, String, Number, Boolean, Symbol, BigInt, Error, RegExp, Map, Set, Date, Promise, Object.getPrototypeOf(Uint8Array) as { prototype: object }, Uint8Array, Buffer, ArrayBuffer, DataView, TextDecoder, TextEncoder].flatMap((c) => [c.prototype as object, c]);
const NAMES = [...new Set([...protos.flatMap((o) => Object.getOwnPropertyNames(o)), "a", "b", "q", "f", "m", "n", "foo", "0", "1", "-1", "1.5", "NaN", "Infinity", "undefined", "null", "true", "then", "index", "input", "groups", "stack", "message", "next", "", " ", "toJSON", "callee", "lastIndex", "raw", "return", ...SYMBOLS.values()])];
/** The property that the name stands for. */
const symbols = new Map([...SYMBOLS].map(([s, k]) => [k, (Symbol as unknown as Record<string, symbol>)[s]!])), real = (k: string): PropertyKey => symbols.get(k) ?? k;
const ARGS: (() => unknown[])[] = [() => [], () => [0], () => ["a"], () => [undefined], () => [JSON.parse("[3]")], () => [1, 2, 3], () => ["a", "b"], () => [/b/], () => [JSON.parse("{}"), "q"]];

const t = new Tables(PROGRAM), bad = new Map<string, string>();
let asked = 0;
const text = (v: unknown): string => (typeof v === "string" ? JSON.stringify(v) : typeof v === "function" ? `the function ${v.name}` : typeof v === "symbol" ? "a symbol" : Array.isArray(v) ? "an array" : typeof v === "object" && v !== null ? "an object" : String(v));
const say = (what: string, said: string, v: unknown): void => { const k = `${what}: the table says ${said}`; if (!bad.has(k)) bad.set(k, v === THREW ? "it throws" : text(v)); };
const THREW = Symbol("threw"), { getOwnPropertyDescriptor: ownOf, defineProperty: define } = Object;
const tried = (f: () => unknown): unknown => { try { return f(); } catch { return THREW; } };
/** What the library has once for all of the program: its prototypes, constructors and namespaces. */
const SHARED = new Set<unknown>(Object.values(Object.getOwnPropertyDescriptors(globalThis)).map((d) => d.value as unknown).filter((v) => typeof v === "object" ? v !== null : typeof v === "function" && "prototype" in v));
for (const [a, make] of VALUES) if (a[0] !== "undef" && a[0] !== "null") for (let o = Object(make()) as object | null; (o = Object.getPrototypeOf(o) as object | null) !== null;) SHARED.add(o);
for (const v of SHARED) for (const w of [Object.getPrototypeOf(v), tried(() => (v as Function).prototype), tried(() => (v as object).constructor)]) if ((typeof w === "object" && w !== null) || typeof w === "function") SHARED.add(w);
for (const v of [...CLASSES, ...FNS.map(([f]) => f)]) { SHARED.delete((v as { prototype?: unknown }).prototype); SHARED.delete(v); }
/** Something of the library's or a primitive, with nothing of the program's in it, nor any of the library's own things. */
const foreign = (v: unknown, depth = 0): boolean => !MADE.has(v) && !SHARED.has(v) && !CLASSES.some((c) => v instanceof c) &&
  (typeof v !== "object" || v === null || depth > 3 || Object.values(v).every((x) => foreign(x, depth + 1)));
const isPrim = (v: unknown): boolean => v === undefined || v === null || (typeof v !== "object" && typeof v !== "function");
const method = (a: AVal, k: string): number | undefined => (a[0] === "inst" || a[0] === "proto" ? t.method(a[1], k)?.[1] : undefined);
/** Is it one of the library's own things, where the table says that there may be one? */
const theirs = (a: AVal, k: string, v: unknown): boolean => SHARED.has(v) && t.shared(a, k);
/** Does the table say that reading the name gives that? (`own`: what the thing itself gives.) */
function reads(a: AVal, k: string, v: unknown, own: unknown): boolean {
  const read = t.read(a, k), m = method(a, k);
  return read === "unknown" || (read === "absent" ? v === undefined : read === "num" ? typeof v === "number" : read === "size" ? v === undefined || typeof v === "number" : read === "plain" || read === "static" ? foreign(v) || theirs(a, k, v) :
    read === "library" ? v === undefined || (foreign(v) && typeof v === "function") || theirs(a, k, v) : read === "made" ? v === CLASSES[a[1] as number] : read === "proto" ? v === CLASSES[a[1] as number]?.prototype :
    read === "born" ? (a[0] === "obj" ? v === own && isPrim(v) && k === "q" : a[0] === "arr" ? v === own && isPrim(v) && namesElement(k) : a[0] === "nums" ? k === "buffer" && (v instanceof ArrayBuffer || v instanceof SharedArrayBuffer) : v === itsPrototype) :
    read === "member" ? (m !== undefined && v === FNS[m]![0]) :
    read === "own" ? v === undefined || (a[0] === "nums" && k === "parent" && (v instanceof ArrayBuffer || v instanceof SharedArrayBuffer)) || v === own && isPrim(v) && (a[0] === "arr" ? namesElement(k) : ["f", "q"].includes(k)) : false);
}

process.noDeprecation = true;                               // (`Buffer.from("a").constructor("b")`)
for (const [a, make] of VALUES) {
  const of = a.join(" ") + ` (${text(make())})`;
  for (const k of NAMES) {
    // reading and calling by name
    const read = t.read(a, k), key = real(k), v = tried(() => (make() as any)[key]), m = method(a, k);
    asked++;
    if (v !== THREW && !reads(a, k, v, (make() as any)?.[key])) say(`reading .${k} of ${of}`, read, v);
    const call = t.invoke(a, k);
    if (call !== "unknown" && m === undefined) for (const args of ARGS) {
      const o = make(), before = ran, r = tried(() => (o as any)[key](...args()));
      asked++;
      // (an object's method may be asked with plain arguments only, where the table does not say that it throws; what goes out
      //  may be handed back, and be called)
      const ok = r === THREW || (call === "prim" ? isPrim(r) : call === "self" ? r === o : call === "nums" ? ArrayBuffer.isView(r) && foreign(r) : call === "plain" ? foreign(r) || a[0] === "shared" && SHARED.has(r) : call === "out" && !SHARED.has(r));
      if (!ok) say(`calling .${k}() of ${of}`, call, r);
      if (ran !== before && call !== "out") say(`calling .${k}() of ${of}`, `${call}, nothing of the program's runs`, "a function of the program's ran");
    }
    // storing
    const store = t.store(a, k), o = make() as any;
    if (store !== "unknown") {
      // (an array of numbers is given nothing but primitives)
      const kept = store === "flat" ? "a text" : {}, had = o !== undefined && o !== null && Object.hasOwn(o, key);
      const was = had ? Object.getOwnPropertyDescriptor(o, key) : undefined, w = tried(() => { o[key] = kept; return o[key]; });
      asked++;
      // (a class is one and the same for all the questions, and so are a function and a prototype, whose methods are put back)
      if (a[0] === "cls" && !had) delete o[key];
      if (a[0] === "proto" || a[0] === "fn" || a[0] === "outside") { if (was) define(o, key, was); else delete o[key]; }
      // (an array's length is no object's, and `(5).__proto__ = x` does nothing without a word. The name of a function or a class
      //  is said to be there once it has been stored, which throws)
      const ok = store === "field" ? w === kept || (a[0] === "fn" || a[0] === "cls" || (a[0] === "nums" && k === "parent")) && w === THREW : store === "length" ? w === THREW : store === "flat" ? w === THREW || (read === "size" ? w === undefined || typeof w === "number" : read === "plain" && isPrim(w)) : store === "out" || w !== kept;
      if (!ok) say(`storing .${k} on ${of}`, store, w);
    }
    // what is looked for in another prototype, once it has been given one (what has no rule in it nobody reads)
    if (read !== "unknown" && t.relink(a, ["obj", 0]) === "links") {
      const p = make() as any, was = Object.getPrototypeOf(p), mark = {};
      Object.setPrototypeOf(p, { [key]: mark });
      const w = tried(() => p[key]);
      Object.setPrototypeOf(p, was);
      asked++;
      if (w === mark && !t.inherits(a, k)) say(`reading .${k} of ${of} that inherits from an object`, "nobody looks there", "it is found there");
    }
    // what is found there once it has been deleted: what the table says of a read still holds, or what it says of one in the
    // prototype above, or there is nothing
    const lost = t.loss(a, k), from = make() as any;
    if (lost !== "unknown" && from !== undefined && from !== null) {
      const was = ownOf(from, key), w = tried(() => { delete from[key]; return from[key]; });
      // (some of them are one and the same for all the questions, `Object` itself among them)
      if (was?.configurable) define(from, key, was);
      asked++;
      if (w !== THREW && !(lost !== "nothing" && (lost[0] === "proto" ? reads(lost, k, w, undefined) : w === undefined)) && !reads(a, k, w, w)) say(`reading .${k} of ${of} once it has been deleted`, lost === "nothing" ? lost : lost[0] === "proto" ? "what the class above has" : "there is nothing", w);
    }
    const here = tried(() => key in (make() as object));
    if (here !== THREW && !t.mayHave(a, k, here as boolean) && !(here === true && Object.hasOwn(make() as object, key))) say(`"${k}" in ${of}`, "the other answer", here);
  }
  for (const [b, index] of VALUES) {
    if (index() === Symbol.iterator) continue;               // (which is no value for a program here)
    const how = t.index(a, b), i = index(), before = ran, v = tried(() => (make() as any)[i as string]);
    asked++;
    if ((b[0] === "outside" || b[0] === "shared") && !isPrim(i)) continue;
    const ok = v === THREW || (how === "elem" ? isPrim(v) : how === "char" ? v === undefined || (typeof v === "string" && v.length === 1) : how === "number" ? v === undefined || typeof v === "number" : how === "flat" ? isPrim(v) : how === "plain" ? foreign(v) : how === "key" ? true : false);
    if (!ok) say(`${of}[${text(i)}]`, how, v);
    // (an object on the right is asked for its text, and one on the left may have a getter there)
    if (how !== "key" && ran !== before) say(`${of}[${text(i)}]`, `${how}, nothing of the program's runs`, "a function of the program's ran");
    // what is stored there: the table knows where it is kept, or says that it is not
    const o = make() as any, kept = {}, w = tried(() => { const at = index() as any; o[at] = kept; return o[at]; });
    asked++;
    if (a[0] === "cls" || a[0] === "proto" || a[0] === "fn" || a[0] === "outside" || a[0] === "shared") for (const k of Reflect.ownKeys(o)) if (ownOf(o, k)?.value === kept) delete o[k];
    if (a[0] !== "outside" && how !== "key" && (how === "elem" ? a[0] !== "arr" : how === "number" ? w === kept : how !== "flat" && w !== THREW)) say(`storing ${of}[${text(i)}]`, how, w === kept ? "it is kept" : w);
    // what makes the one the prototype of the other: where that is nothing, it inherits from what it has inherited from before
    // (an object may be left with nothing, as some are made)
    const child = make() as any, was = tried(() => Object.getPrototypeOf(child)), set = tried(() => Object.setPrototypeOf(child, index() as any));
    asked++;
    if (set !== THREW && was !== THREW) {
      const is = Object.getPrototypeOf(child);
      if (t.relink(a, b) === "nothing" && is !== was && !(a[0] === "obj" && is === null)) say(`making ${text(index())} the prototype of ${of}`, "nothing", "it has another one");
      if (is !== was) Object.setPrototypeOf(child, was as object);
    }
    // tests
    const e = index(), inst = tried(() => (make() as any) instanceof (e as any));
    if (inst !== THREW && !t.mayInst(a, b, inst as boolean)) say(`${of} instanceof ${text(e)}`, "the other answer", inst);
    for (const same of [make() === index(), (() => { const x = make(); return a === b && x === x; })()]) if (!mayEq(a, b, same)) say(`${of} === ${text(i)}`, "the other answer", same);
    // what an operator gives
    for (const [op, f] of [["+", (x: any, y: any) => x + y], ["-", (x: any, y: any) => x - y], ["*", (x: any, y: any) => x * y], ["&", (x: any, y: any) => x & y], [">>>", (x: any, y: any) => x >>> y]] as [string, (x: any, y: any) => unknown][]) {
      const r = tried(() => f(make(), index()));
      if (r === THREW || typeof r === "number") continue;
      const big = mayBig(a) || mayBig(b), str = op === "+" && (mayStr(a) || mayStr(b));
      if (typeof r === "bigint" ? !big : typeof r === "string" ? !str : true) say(`${of} ${op} ${text(index())}`, "no value of this kind", r);
    }
  }
  const each = t.iterate(a), xs = tried(() => [...(make() as any)]);
  if (each === "throws" ? xs !== THREW : each === "chars" ? xs === THREW || (xs as unknown[]).some((x) => typeof x !== "string") : each === "numbers" ? xs === THREW || (xs as unknown[]).some((x) => typeof x !== "number") : each === "plain" ? xs !== THREW && !foreign(xs) : xs !== THREW && !(xs as unknown[]).every((x) => foreign(x) || SHARED.has(x))) say(`iterating over ${of}`, each, xs);
  for (const type of ["undefined", "object", "boolean", "number", "bigint", "string", "symbol", "function", "none"]) {
    const is = typeof make() === type;
    asked++;
    if (!mayTypeof(a, type, is)) say(`typeof ${of} === "${type}"`, "the other answer", is);
  }
  if (!mayArr(a, Array.isArray(make()))) say(`Array.isArray(${of})`, "the other answer", Array.isArray(make()));
  if (!mayTruthy(a, Boolean(make()))) say(`Boolean(${of})`, "the other answer", Boolean(make()));
  if (plain(a) && !foreign(make()) && !(a[0] === "shared" && SHARED.has(make()))) say(of, "plain", make());
}
/** How many questions, and where the table leaves something out. */
export const answer = { asked, bad: [...bad].map(([k, v]) => `${k}; in Node: ${v}`) };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const b of answer.bad.slice(0, 60)) console.log(b);
  console.log(`${asked} questions, ${bad.size} where the table leaves something out`);
  process.exitCode = bad.size ? 1 : 0;
}
