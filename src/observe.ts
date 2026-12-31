// The comparison with Node: the program runs with the value of every expression, parameter and `this` recorded, and each
// has to be among the values the certificate has for its place. So does, at the end, everything that the arrays, objects
// and instances hold that the program made.
//
// What the kernel proves is proved of the type IR. This is the test of the two steps no proof covers: that the lowering
// says what the program says, and that the rules are JavaScript's. The program also runs as it is, and prints the same:
// a recorder that changed it could make the same mistake as the lowering, and neither would show. And it runs as Node
// itself translates it, for which the answer holds only if the two translations do the same.
//
// What a run showed is told by places in the text (`Recording`), not by the numbers that this version of the checker gave
// them: so a run can be kept, and held against another version without running the program again.
import ts from "typescript";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isAround } from "./around.ts";
import { joinOf } from "./bundle.ts";
import { ANY_NAME, classGoals, NUMBERED, OTHER, SYMBOLS, TAKEN, UNSAID, spell, tyAcceptsNullish, type AVal, type PKind } from "./ir.ts";
import type { Result } from "./check.ts";
import { OF_THE_WEB, ASYNC_GENERATOR, CLONED_CLASSES, EACH, ERRORS, GENERATOR, HELPER, KEYS, MADE, NUMBERS, OF_ALL, OF_ARRAYS, OF_FUNCTIONS, PROMISE, STACKS, VALUES, libraryCalls, libraryClasses } from "./library.ts";
import { KNOWN_PATHS, STANDING, nodeCalls, oneName, BIGINT_STATS, nodeClasses } from "./node.ts";
import { numbersOf, position } from "./check.ts";
import { decoratorsOf, type Lowered } from "./lower.ts";
import type { Proof } from "./prove.ts";
import { answers, arrayKeeps, namesElement, says } from "./tables.ts";
import { javascript, nodes } from "./translations.ts";

/** Something that is written in the text, by where it stands. */
type Where = string;
const where = (n: ts.Node): Where => `${n.pos}:${n.end}`;
/** A value as a run shows it: a function, a class, an instance, an object and an array by what made it. Of the library's
 *  classes that is their name, and where an instance is made (`Map 12:20`). An array that nothing written in the text has
 *  made is `["arr", "?"]`, and what an iterator's `next()` gives is `["step"]`. An object that nobody here has made and
 *  that has what a class of the program's has is `["below", class]`: an instance of a class outside, or one with its prototype. */
type Sight = ["undef"] | ["null"] | ["const", PKind, string] | Extract<AVal, ["prim", ...unknown[]]> | ["fn" | "cls" | "inst" | "proto" | "obj" | "arr" | "below", Where] | ["step"] | ["nums", string] | ["outside"] | ["theirs"];

export interface Recording extends Outcome {
  /** Where the first of the tests has thrown that stand for casts, in a program that is run with those; and where there had to be
   *  one that the recorder cannot put there: then it was another program. */
  threw?: string | undefined;
  blind?: string | undefined;
  /** Where something stood that does not get past the place with a type (`--first`). From then on nothing was recorded. */
  stopped?: string | undefined;
  /** What stood at an expression (`value`), was a function's `this` or a parameter: `["value 12:20", sight]`. */
  stood: [spot: string, sight: Sight][];
  /** What the things that the program made held at the end: the holder, the property's name or the index, the value. */
  held: [holder: Sight, key: string, sight: Sight][];
}
interface Outcome {
  /** It did not run at all. */
  failed: string | undefined;
  /** It ran, and an error ended it: what comes after was not seen. */
  ended: string | undefined;
  /** With its values recorded the program printed something else. */
  changed: boolean;
  /** In Node's own translation it did: what is checked is the program as TypeScript translates it. */
  otherwise: boolean;
  /** Run as the modules that it is made of it did: then the one text that is checked is not the program. */
  apart: boolean;
}
/** A value that stood where the certificate does not have it. */
export interface Miss { seen: string; at: string; where: string }
export interface Observation extends Outcome { stopped?: string | undefined; values: number; misses: Miss[]; threw?: string | undefined; blind?: string | undefined }

/** The library's functions that a program can hold as values, each by one name. */
const SETTERS = [...libraryClasses].flatMap(([name, c]) => (c.getters ?? []).flatMap(([k, , set]) => (set ? [`${name}.set ${k}`] : [])));
const LIBRARY_FUNCTIONS = [...new Set([...libraryCalls.keys(), ...nodeCalls.keys()].map(oneName))];

/** The recorder, a module of its own: the program may call its functions and variables what it likes, and may put other
 *  methods on the library's prototypes. `$S(spot, value)` records; `$F`, `$C`, `$M` and `$N` name functions, classes, what
 *  literals and library calls make, and instances of the library's classes; `$G` a function that `new` makes objects of, with
 *  its `prototype`, and `$B`, at the start of that, its `this` where `new` has made it; `$O` looks at the object of such a call
 *  first: what another object's `map` gives was not made there. `a?.b.c()` is `$X(() => $Q(a).b.c())`, so that every link of it can be recorded: `$Q` ends the whole
 *  chain where there is nothing, and `$Z` is the `a.b` of `a.b?.()`, with its `this`. `$T(at, classes, value)` is the test that a
 *  cast stands for: it throws where `instanceof` finds none of the classes. */
export const RECORDER = `
import { writeFileSync } from "node:fs";
import process from "node:process";
import { types } from "node:util";
const call = Function.prototype.call, bound = (f) => call.bind(f);
const hasIn = Reflect.has, splitOf = bound(String.prototype.split), sourceOf = bound(Function.prototype.toString), includes = bound(String.prototype.includes);
const getOf = bound(WeakMap.prototype.get), setOf = bound(WeakMap.prototype.set), hasOf = bound(WeakMap.prototype.has);
const fns = new WeakMap(), classes = new WeakMap(), protos = new WeakMap(), made = new WeakMap(), library = new WeakMap();
const proto = Object.getPrototypeOf, own = Object.getOwnPropertyDescriptor, define = Object.defineProperty;
const isView = ArrayBuffer.isView, isArray = Array.isArray, isProxy = types.isProxy, isGenerator = types.isGeneratorObject, json = JSON.stringify, text = String, keys = Object.keys, ownKeys = Reflect.ownKeys;
// (which kind of array of numbers: Node's own is a Uint8Array too)
const tagOf = bound(own(proto(Uint8Array.prototype), Symbol.toStringTag).get), isIn = bound(Object.prototype.isPrototypeOf), ofNode = Buffer.prototype;
const eachOf = [Map, Set].map((c) => bound(c.prototype.forEach));
// (the library's symbols, by their names in the IR, and the names of members that the program has worked out, by where they stand)
const symbols = [${[...SYMBOLS].map(([s, k]) => `[${JSON.stringify(k)}, Symbol.${s}]`).join(", ")}], worked = Object.create(null);
const named = (k) => { for (let i = 0; i < symbols.length; i++) if (symbols[i][0] === k) return symbols[i][1]; return k in worked ? worked[k] : k; };
const spelled = (k) => { for (let i = 0; i < symbols.length; i++) if (symbols[i][1] === k) return symbols[i][0]; return typeof k === "string" ? k : undefined; };
const descriptionOf = bound(own(Symbol.prototype, "description").get);
// (what the program has not named itself is named by where it goes: by a symbol's description in brackets)
function nameIt(v, name) {
  let k = named(name);
  if (typeof k === "symbol") { const d = descriptionOf(k); k = d === undefined ? "" : "[" + d + "]"; }
  define(v, "name", { value: k, configurable: true });
}
// (what stores into a property of theirs is a function of its own, where the model has one)
const settersOf = new Set(${JSON.stringify(SETTERS)});
function native(name, p) {
  setOf(protos, p, name);
  for (let o = p; o !== null && o !== Object.prototype; o = proto(o)) for (const k of ownKeys(o)) {
    const d = own(o, k), f = d.value ?? d.get, by = spelled(k);
    if (typeof f === "function" && k !== "constructor" && !hasOf(fns, f) && by !== undefined) setOf(fns, f, name + "." + by);
    if (typeof d.set === "function" && !hasOf(fns, d.set) && settersOf.has(name + ".set " + by)) setOf(fns, d.set, name + ".set " + by);
  }
}
for (const c of [${[...libraryClasses.keys()].filter((c) => c !== EACH && c !== HELPER && c !== GENERATOR && c !== ASYNC_GENERATOR).join(", ")}]) { setOf(classes, c, c.name); setOf(library, c.prototype, c.name); native(c.name, c.prototype); }
for (const it of [new Map().keys(), new Set().keys(), [].keys(), ""[Symbol.iterator](), "".matchAll(/a/g), new URLSearchParams().keys(), new Headers().keys(), new FormData().keys()]) native(${JSON.stringify(EACH)}, proto(it));
native(${JSON.stringify(HELPER)}, proto([].keys().map((x) => x)));
const generatorProto = proto(proto((function* () { })()));
native(${JSON.stringify(GENERATOR)}, generatorProto);
const asyncGeneratorProto = proto(proto((async function* () { })()));
native(${JSON.stringify(ASYNC_GENERATOR)}, asyncGeneratorProto);
const standing = ${STANDING};
for (const path of ${JSON.stringify([...nodeClasses.keys()].filter((k) => !nodeClasses.get(k)!.hidden))}) { const c = standing(path); if (typeof c === "function") { setOf(classes, c, path); setOf(library, c.prototype, path); native(path, c.prototype); } }
for (const path of ${JSON.stringify(LIBRARY_FUNCTIONS)}) { const f = standing(path); if (typeof f === "function" && !hasOf(fns, f)) setOf(fns, f, path); }
const seen = Object.create(null), many = Object.create(null), file = process.argv[2];
const kept = [], known = new WeakSet(), whole = new WeakSet(), met = new WeakSet(), knownTo = bound(WeakSet.prototype.has), know = bound(WeakSet.prototype.add);
// (what the library has once for all of a program, and of which the rules know more than of what is from outside)
const owned = new WeakSet(), isThing = (v) => typeof v === "function" || (typeof v === "object" && v !== null);
for (const path of ${JSON.stringify(KNOWN_PATHS)}) {
  const f = standing(path);
  for (const from of [f, typeof f === "function" ? own(f, "prototype")?.value : undefined]) for (let o = from; isThing(o); o = proto(o)) know(owned, o);
}
function keep(v) { if (kept.length < 20000 && !knownTo(known, v)) { know(known, v); kept[kept.length] = v; } }
// (functions beside the rest: a program may make many of them, and few hold anything)
const functions = [], makers = new WeakSet(), firsts = new WeakSet(), early = new WeakSet();
/** What the program's generator functions have for the prototype of what they give. (Node has generator functions as well.) */
const generators = new WeakSet();
function ours(f, at) { const p = own(f, "prototype")?.value; if (p !== undefined && (proto(p) === generatorProto || proto(p) === asyncGeneratorProto)) know(generators, p); setOf(fns, f, at); }
function name(v) {
  if (v === undefined) return ["undef"];
  if (v === null) return ["null"];
  switch (typeof v) {
    case "number": return ["const", "num", text(v)];
    case "string": return v.length > 100 ? ["prim", "str"] : ["const", "str", v];
    case "boolean": return ["const", "bool", text(v)];
    case "bigint": return ["prim", "big"];
    case "symbol": return ["prim", "sym"];
    case "function": return hasOf(classes, v) ? ["cls", getOf(classes, v)] : hasOf(fns, v) ? ["fn", getOf(fns, v)] : knownTo(owned, v) ? ["theirs"] : ["outside"];
  }
  if (hasOf(made, v)) return getOf(made, v);
  // (who asked it anything would run what the program has written)
  if (isProxy(v)) return ["outside"];
  if (knownTo(owned, v) && !hasOf(protos, v)) return ["theirs"];
  if (isArray(v)) return ["arr", "?"];
  // (a class's prototype is no instance of the class above it, whose prototype it has)
  if (hasOf(protos, v)) return ["proto", getOf(protos, v)];
  const p = proto(v);
  // (nor is what a generator function has for the prototype of what it gives)
  if ((p === generatorProto || p === asyncGeneratorProto) && !isGenerator(v)) return ["proto", getOf(protos, p)];
  // (and one of a class of theirs, below one of the program's, looks like an instance of that)
  const c = p !== null && hasOf(protos, p) ? own(v, "constructor") : undefined;
  if (c !== undefined && typeof c.value === "function" && !hasOf(fns, c.value) && !hasOf(classes, c.value) && own(c.value, "prototype")?.value === v) return ["outside"];
  // (and that it stays, whatever the program makes its prototype later)
  if (p !== null && hasOf(protos, p)) { const d = ["inst", getOf(protos, p)]; setOf(made, v, d); return d; }
  // (a DataView, or one of a class below it, is a view too: ask for its class first)
  if (isView(v)) return ["nums", isIn(ofNode, v) ? "Buffer" : tagOf(v) ?? "DataView"];
  if (p !== null && knownTo(generators, p)) return ["inst", getOf(protos, proto(p))];
  for (let q = p; q !== null; q = proto(q)) if (hasOf(protos, q)) return ["below", getOf(protos, q)];
  const ks = keys(v);
  return ks.length === 2 && ks[0] === "value" && ks[1] === "done" ? ["step"] : ["outside"];
}
export function $N(at, v) {
  // (nothing is read from the object: a class of the program's may have an accessor under any name. What a function of the
  //  library gives may be what was there before, as \`Promise.resolve(p)\` gives p)
  const p = isProxy(v) ? null : proto(v), c = p === null ? undefined : getOf(library, p);
  if (c !== undefined && !hasOf(made, v) && !knownTo(met, v)) { setOf(made, v, ["inst", c + " " + at]); keep(v); }
  know(whole, v);
  return v;
}
// (behind such a place the program that has been checked has no value of another kind: there it has ended, and this one goes on by itself)
let stopped;
const before = Object.create(null), after = Object.create(null);
export function $Y(all) { for (const [q, back, ways] of all) { const of = back ? before : after; (of[q] ??= []).push(ways); } }
function passes(v, ways) {
  if (v === undefined || v === null) return true;
  const thing = isThing(v), odd = thing && isProxy(v);
  const one = (k, x) => {
    if (k === "typeof") return typeof v === x;
    if (k === "arr") return isArray(v);
    if (k === "has") return odd || hasIn(thing ? v : proto(v), x);
    // (a proxy is something from outside for the checker, and no instance; to ask it would run its traps)
    if (odd) return false;
    for (let p = thing ? proto(v) : null; p !== null; p = proto(p)) if (hasOf(protos, p) && splitOf(getOf(protos, p), " ")[0] === x) return true;
    return false;
  };
  for (let i = 0; i < ways.length; i++) { let all = true; for (let j = 0; j < ways[i].length; j++) all = all && one(ways[i][j][0], ways[i][j][1]); if (all) return true; }
  return false;
}
function stop(q) { stopped = q; write(); }
const fits = (v, all) => { if (all !== undefined) for (let i = 0; i < all.length; i++) if (!passes(v, all[i])) return false; return true; };
export function $S(q, v) {
  if (stopped !== undefined) return v;
  if (!fits(v, before[q])) { stop(q); return v; }
  stood(q, v);
  if (!fits(v, after[q])) stop(q);
  return v;
}
function stood(q, v) {
  let d = name(v);
  if (d[0] === "inst") { keep(v); know(met, v); }
  if (d[0] === "proto" && !hasOf(library, v)) keep(v);
  if (d[0] === "const") {                    // (of a place that takes a thousand different numbers the kind is enough)
    const k = q + d[1], n = many[k] ?? 0;
    if (n > 1000) d = ["prim", d[1]]; else many[k] = n + 1;
  }
  const s = q + " " + json(d);
  if (ended && seen[s] === undefined) { seen[s] = 1; write(); } else seen[s] = 1;
}
// (what stands there may have come after the method, by a name that is worked out or with the parts of another object: then
//  it has its own name already, or is no function)
function method(d, at, which) { const f = d !== undefined && (which === "get" ? d.get : which === "set" ? d.set : d.value); if (typeof f === "function" && !hasOf(fns, f) && !includes(sourceOf(f), "[native code]")) ours(f, at); }
// (from the last on: of two whose names came out the same that is the one that is there)
function methods(o, ms) { for (let i = ms.length - 1; i >= 0; i--) method(own(o, named(ms[i][0])), ms[i][1], ms[i][2]); }
export function $K(at, k) { return worked[at] = ownKeys({ [k]: 0 })[0]; }
export function $F(f, v, name) {
  if (v === undefined) return v;
  if (functions.length < 20000 && !knownTo(known, v)) { know(known, v); functions[functions.length] = v; }
  ours(v, f);
  if (name !== undefined && v.name === "") nameIt(v, name);
  return v;
}
export function $G(f, v, name, soon) {
  // (the first time: later the program may have put something else there. One that gets another before anybody can look has none here, and should
  //  anybody see it, it is an object that the certificate has not)
  if (v !== undefined && !knownTo(makers, v)) { const p = own(v, "prototype").value; know(makers, v); if (soon) know(early, p); else { know(firsts, p); setOf(protos, p, f); keep(p); } }
  return $F(f, v, name);
}
// (what \`new\` makes of a class below the function is an instance of that)
export function $B(f, v, target) { if (target !== undefined && !hasOf(classes, target) && !hasOf(made, v)) { setOf(made, v, ["inst", f]); keep(v); } return v; }
export function $C(c, v, ms, fixed, name) {
  setOf(classes, v, c); setOf(protos, v.prototype, c); keep(v);
  methods(v.prototype, ms);
  methods(v, fixed);
  const d = own(v, "name");
  if (name !== undefined && d !== undefined && d.value === "") nameIt(v, name);
}
// (the last of a member's or a class's decorators, which is called first: what stands there by then nobody finds there any more when the class is done)
export function $D(at, shows, named) {
  return (v, told) => {
    if (told.kind === "class") return void shows(v);
    // (a decorator of a member may know the class by its name)
    const c = named?.();
    if (c !== undefined) shows(c);
    for (const f of told.kind === "accessor" ? [v.get, v.set] : [v]) if (!hasOf(fns, f)) ours(f, at);
    if (told.static) told.addInitializer(function () { shows(this); });
  };
}
const NOTHING = {}, apply = Reflect.apply;
export function $Q(v) { if (v === undefined || v === null) throw NOTHING; return v; }
export function $X(chain) { try { return chain(); } catch (e) { if (e === NOTHING) return undefined; throw e; } }
export function $Z(o, k) { const m = $Q(o[k]); return (...given) => apply(m, o, given); }
const called = Object.create(null);
// (an array that nobody here has made may be from outside, and then what its methods give is too)
export function $O(at, v) { called[at] = isArray(v) && hasOf(made, v); return v; }
export function $M(kind, at, v, ms) {
  if (called[at] === false) return v;
  if (kind === "arr" && v !== null && typeof v === "object") $N(at, v);
  if (v !== null && typeof v === "object" && !hasOf(made, v) && (kind === "obj" || isArray(v))) { setOf(made, v, [kind, at]); keep(v); }
  if (ms) methods(v, ms);
  return v;
}
/** What the things that were made hold when the program ends: \`[holder, key, value]\`. */
let threw;
export function $T(at, cs, v) {
  if (cs.length === 1 && cs[0] === "!") {
    if (v !== undefined && v !== null) return v;
    threw ??= at;
    throw new TypeError("what is said to stand here does not");
  }
  if (v === undefined ? cs.includes("undefined") : v === null ? cs.includes("null") : false) return v;
  if (typeof v === "number") for (let i = 0; i < cs.length; i++) if (cs[i] === "= " + v || ((v | 0) === v && (cs[i].startsWith("& ") ? (v & +cs[i].slice(2)) === 0 || (v & +cs[i].slice(2)) === +cs[i].slice(2) : cs[i].startsWith("[ ") && v >= +cs[i].split(" ")[1] && v <= +cs[i].split(" ")[2]))) return v;
  for (let p = typeof v === "object" || typeof v === "function" ? proto(v) : null; p !== null; p = proto(p)) {
    const c = getOf(protos, p)?.split(" ")[0];
    for (let i = 0; i < cs.length; i++) if (cs[i] === c) return v;
  }
  threw ??= at;
  throw new TypeError("what is said to stand here does not");
}
function contents() {
  const out = Object.create(null);
  for (let i = 0; i < kept.length + functions.length; i++) {
    const o = i < kept.length ? kept[i] : functions[i - kept.length], d = name(o), ks = keys(o);
    // (what stands there from the beginning on is in no list)
    // (a program that has ended before the function got another one: nobody has seen the first)
    if (knownTo(makers, o) && !knownTo(early, own(o, "prototype")?.value)) ks[ks.length] = "prototype";
    if (knownTo(firsts, o) && !includes(json(ks), '"constructor"')) ks[ks.length] = "constructor";
    for (let j = 0; j < 2; j++) try { let n = 0; eachOf[j](o, (v, k) => { if (n++ < 300) { out[json([d, ${JSON.stringify(VALUES)}, name(v)])] = 1; if (j === 0) out[json([d, ${JSON.stringify(KEYS)}, name(k)])] = 1; } }); } catch { }
    for (let j = 0; j < ks.length && j < 300; j++) {
      const p = own(o, ks[j]);
      // (one whose constructor has thrown is nobody's, and has not got all that it would have been born with)
      if (p !== undefined && "value" in p && !(p.value === undefined && d[0] === "inst" && !knownTo(whole, o))) out[json([d, ks[j], name(p.value)])] = 1;
    }
  }
  return keys(out);
}
// (Node shows what nobody has caught when the program has ended, and that runs its code again: from then on all that is new
//  is told at once)
let ended = false;
const write = () => writeFileSync(file, json([keys(seen), contents(), threw, stopped]));
process.on("exit", () => { ended = true; if (stopped === undefined) write(); });
`;
/** The program that records, and the spots by their numbers. The lowering says which expressions it has written, and which
 *  calls make an array; nothing else is asked of it. */
export function instrument(r: Result): { text: string; spots: string[]; blind: string | undefined } {
  const { valueOf, fnOf, classOf, makers, argumentsAt } = r.lowered, spots: string[] = [], numbers = new Map<string, number>(), tests = testsOf(r);
  // (the program may have a `$S` of its own)
  const own = new Set<string>(), look = (n: ts.Node): void => { if (ts.isIdentifier(n)) own.add(n.text); ts.forEachChild(n, look); };
  look(r.file);
  let $ = "$", blind: string | undefined;
  while ([...own].some((name) => name.startsWith($))) $ += "$";
  const K = ts.SyntaxKind;
  const transform: ts.TransformerFactory<ts.SourceFile> = (ctx) => (file) => {
    const f = ctx.factory;
    const spot = (what: "value" | "this" | "parameter", n: ts.Node): ts.Expression => {
      const s = `${what} ${where(n)}`;
      let i = numbers.get(s);
      if (i === undefined) numbers.set(s, (i = spots.push(s) - 1));
      return f.createNumericLiteral(i);
    };
    const at = (n: ts.Node): ts.Expression => f.createStringLiteral(where(n));
    /** What stands for the name of a member that has worked it out. (No name of the program's is this one.) */
    const workedAt = (m: ts.Node): string => `\ue001${where(m)}`;
    const run = (name: "$S" | "$F" | "$G" | "$B" | "$C" | "$D" | "$K" | "$M" | "$N" | "$O" | "$Q" | "$T" | "$X" | "$Z", ...args: ts.Expression[]): ts.Expression => f.createCallExpression(f.createIdentifier($ + name.slice(1)), undefined, args);
    const through = (p: ts.Node): p is ts.ParenthesizedExpression | ts.AsExpression | ts.NonNullExpression | ts.SatisfiesExpression | ts.TypeAssertion | ts.ExpressionWithTypeArguments => isAround(p);
    // (what is only said to be there: `declare var x`, `declare global { function f(): void }`)
    const said = new Set<string>(), says = (n: ts.Node, inner: boolean): void => {
      const declared = inner || ts.canHaveModifiers(n) && ts.getModifiers(n)?.some((m) => m.kind === K.DeclareKeyword) === true, name = (n as ts.NamedDeclaration).name;
      if (declared && (ts.isVariableDeclaration(n) || ts.isFunctionDeclaration(n) || ts.isModuleDeclaration(n) || ts.isClassDeclaration(n)) && name && ts.isIdentifier(name)) said.add(name.text);
      ts.forEachChild(n, (c) => says(c, declared));
    };
    says(file, false);
    const isSuper = (e: ts.Expression): boolean => { while (through(e)) e = e.expression; return ts.isCallExpression(e) && e.expression.kind === K.SuperKeyword; };
    /** May the expression stand inside a call without changing what the program does? */
    const wraps = (o: ts.Expression): boolean => {
      const p = o.parent;
      if (through(p)) return wraps(p);
      if (ts.isExpressionWithTypeArguments(p)) return false;                                   // (Node prints a class by its text up to the `{`)
      // (a decorator `@a.b` is called for a)
      if (ts.isDecorator(p)) { let c = o; while (through(c)) c = c.expression; return !(ts.isPropertyAccessExpression(c) || ts.isElementAccessExpression(c)); }
      // `a.b()`, `a[b]()` and `(a.b)()` hand a over as `this`
      if (ts.isCallExpression(p) && p.expression === o) { let c = o; while (through(c)) c = c.expression; if (ts.isPropertyAccessExpression(c) || ts.isElementAccessExpression(c)) return false; }
      if (ts.isBinaryExpression(p) && p.left === o && p.operatorToken.kind >= K.FirstAssignment && p.operatorToken.kind <= K.LastAssignment) return false;
      if ((ts.isPrefixUnaryExpression(p) || ts.isPostfixUnaryExpression(p)) && (p.operator === K.PlusPlusToken || p.operator === K.MinusMinusToken)) return false;
      if (ts.isTypeOfExpression(p)) { let c = o; while (through(c)) c = c.expression; if (ts.isIdentifier(c) && (c.text === "arguments" && !argumentsAt.has(c) || said.has(c.text))) return false; } // (of what nobody declares it throws nothing)
      if (ts.isExpressionStatement(p) && ts.isStringLiteral(o)) return false;                  // a directive
      if (ts.isExpressionStatement(p) && isSuper(o)) return false;                             // (TypeScript has to know it, see `statements`)
      return !ts.isOptionalChain(o) || outer(o) === o || apart(o);
    };
    /** The last link of the optional chain. */
    const outer = (o: ts.Expression): ts.Expression => (ts.isOptionalChain(o.parent) && o.parent.expression === o ? outer(o.parent) : o);
    /** Can the chain be taken apart? (`(a?.b)()` takes its `this` from within, so may the bare `v?.()` of a name without a value of its
     *  own, which a namespace exports, and `super` is no value.) */
    const apart = (o: ts.Expression): boolean => { if (yields(outer(o))) return false; let b: ts.Node = o; while (ts.isPropertyAccessExpression(b) || ts.isElementAccessExpression(b) || ts.isCallExpression(b) || through(b)) b = b.expression; if (b.kind === K.SuperKeyword || ts.isIdentifier(b) && !valueOf.has(b)) return false; let c = outer(o); while (through(c.parent)) c = c.parent; return !(ts.isCallExpression(c.parent) && c.parent.expression === c); };
    /** Does the expression yield or wait, outside of the functions in it? (A chain that is taken apart becomes a function.) */
    const yields = (n: ts.Node): boolean => ts.isYieldExpression(n) || ts.isAwaitExpression(n) || (!ts.isFunctionLike(n) && (ts.forEachChild(n, (c) => yields(c) || undefined) ?? false));
    /** The link without its `?.`; `n` is what has become of it. */
    const link = (o: ts.Expression, n: ts.Expression): ts.Expression => {
      const may = (o as ts.CallChain).questionDotToken !== undefined, sure = (e: ts.Expression): ts.Expression => (may ? run("$Q", e) : e);
      if (ts.isPropertyAccessExpression(n)) return f.createPropertyAccessExpression(sure(n.expression), n.name);
      if (ts.isElementAccessExpression(n)) return f.createElementAccessExpression(sure(n.expression), n.argumentExpression);
      if (!ts.isCallExpression(n)) return (n as ts.NonNullExpression).expression;
      let c: ts.Expression = n.expression;
      if (may) {
        while (through(c)) c = c.expression;
        c = ts.isPropertyAccessExpression(c) ? run("$Z", c.expression, f.createStringLiteral(c.name.text)) : ts.isElementAccessExpression(c) ? run("$Z", c.expression, c.argumentExpression) : sure(c);
      }
      return f.createCallExpression(c, undefined, n.arguments);
    };
    const inferred = (o: ts.Node): string | undefined => {
      const p = o.parent;
      if (through(p)) return inferred(p);
      if ((ts.isPropertyAssignment(p) || ts.isPropertyDeclaration(p)) && p.initializer === o) {
        // (a function takes the symbol's description in brackets, not the key by which the IR knows it)
        return nameOf(p.name) ?? workedAt(p);
      }
      if ((ts.isVariableDeclaration(p) || ts.isParameter(p) || ts.isBindingElement(p)) && p.initializer === o && ts.isIdentifier(p.name)) return p.name.text;
      if (ts.isShorthandPropertyAssignment(p) && p.objectAssignmentInitializer === o) return p.name.text;
      if (ts.isBinaryExpression(p) && [K.EqualsToken, K.QuestionQuestionEqualsToken, K.BarBarEqualsToken, K.AmpersandAmpersandEqualsToken].includes(p.operatorToken.kind) && p.right === o && ts.isIdentifier(p.left)) return p.left.text;
      return undefined;
    };
    /** Does the property give a function or a class that has none its name? */
    const names = (p: ts.Node): boolean => {
      let e: ts.Node | undefined = ts.isPropertyAssignment(p) || ts.isPropertyDeclaration(p) ? p.initializer : undefined;
      while (e && through(e)) e = e.expression;
      return e !== undefined && (ts.isArrowFunction(e) || (ts.isFunctionExpression(e) || ts.isClassExpression(e)) && !e.name);
    };
    const nameOf = (n: ts.PropertyName): string | undefined => (ts.isComputedPropertyName(n) ? (ts.isStringLiteralLike(n.expression) ? n.expression.text : SYMBOLS.get(/^Symbol\.(\w+)$/.exec(n.expression.getText())?.[1] ?? "")) : ts.isNumericLiteral(n) ? String(Number(n.text)) : ts.isBigIntLiteral(n) ? String(BigInt(n.text.slice(0, -1))) : n.text);
    /** The methods among the members, by their names, and the functions of the accessors, which a descriptor gives. (Of two
     *  members of one name the later is there, but for a signature, which is nowhere, and a getter and a setter, which are one
     *  accessor. A private one nobody else can name: it gets its name where it is read, from the nearest class that has it.) */
    const privateMethod = (n: ts.PrivateIdentifier): ts.Node | undefined => {
      for (let c = ts.findAncestor(n, ts.isClassLike); c; c = ts.findAncestor(c.parent, ts.isClassLike)) {
        const m = c.members.find((m) => m.name && ts.isPrivateIdentifier(m.name) && m.name.text === n.text);
        if (m) return ts.isMethodDeclaration(m) && fnOf.has(m) ? m : undefined;
      }
      return undefined;
    };
    const methods = (all: readonly ts.NamedDeclaration[], fixed = false): ts.Expression => f.createArrayLiteralExpression(all.filter((m) => fixed === (ts.canHaveModifiers(m) && ts.getModifiers(m)?.some((x) => x.kind === K.StaticKeyword) === true) && !(m.name && ts.isPrivateIdentifier(m.name))).flatMap((m, i, ms) => {
      if (decoratorsOf(m).length) return [];                                      // (see `$D`)
      // (one that is worked out the run says)
      const name = (x: ts.NamedDeclaration): string | undefined => x.name && (nameOf(x.name as ts.PropertyName) ?? workedAt(x));
      const kind = (x: ts.NamedDeclaration): string => (ts.isGetAccessor(x) ? "get" : ts.isSetAccessor(x) ? "set" : "value");
      const both = ts.isPropertyDeclaration(m) && r.lowered.pairs.has(m) ? name(m) : undefined;
      if (both !== undefined) return ["get", "set"].map((half) => f.createArrayLiteralExpression([f.createStringLiteral(both), at(m), f.createStringLiteral(half)]));
      const k = (ts.isMethodDeclaration(m) || ts.isGetAccessor(m) || ts.isSetAccessor(m)) && fnOf.has(m as ts.FunctionLikeDeclaration) ? name(m) : undefined;
      const later = ms.slice(i + 1).some((x) => name(x) === k && (kind(x) === kind(m) || kind(x) === "value" || kind(m) === "value") && !(ts.isMethodDeclaration(x) && !x.body));
      return k === undefined || later ? [] : [f.createArrayLiteralExpression([f.createStringLiteral(k), at(m), f.createStringLiteral(kind(m))])];
    }));
    /** The class gets its name, and its methods. */
    const shows = (o: ts.ClassLikeDeclaration, c: ts.Expression): ts.Expression => {
      const name = ts.isExpression(o) && !o.name ? inferred(o) : undefined;
      return run("$C", at(o), c, methods(o.members), methods(o.members, true), ...(name === undefined ? [] : [f.createStringLiteral(name)]));
    };
    /** With a decorator behind those that the class or the member has: it is the first one to be called. */
    const lastBy = (o: ts.Node, all: readonly ts.ModifierLike[] | undefined, c: ts.ClassLikeDeclaration): readonly ts.ModifierLike[] | undefined => {
      if (!decoratorsOf(o).length) return all;
      const i = all!.findLastIndex(ts.isDecorator) + 1, v = f.createIdentifier(`${$}c`);
      const named = c.name && o !== c ? [f.createArrowFunction(undefined, undefined, [], undefined, undefined, f.createIdentifier(c.name.text))] : [];
      return [...all!.slice(0, i), f.createDecorator(run("$D", at(o), f.createArrowFunction(undefined, undefined, [f.createParameterDeclaration(undefined, undefined, v)], undefined, undefined, shows(c, v)), ...named)), ...all!.slice(i)];
    };
    /** At the start of a function: what it was given. */
    const given = (o: ts.FunctionLikeDeclaration): ts.Expression[] => o.parameters.flatMap((p) => {
      if (!ts.isIdentifier(p.name) || p.name.text === "this") return [];
      const v = f.createIdentifier(p.name.text);
      return [run("$S", spot("parameter", p), p.dotDotDotToken ? run("$M", f.createStringLiteral("arr"), at(p), v) : v)];
    });
    // What a pattern takes apart in the list of the parameters no expression reads. Where it is asked whether it is what its type says, it gets a
    // name, and is taken apart where the body begins. That is the same as long as nothing runs in between, and all names are found again.
    const handed = new Set([...r.lowered.stops.keys()].flatMap((q) => { const { kind, node: p } = r.lowered.places[q]!; return kind === "parameter" && ts.isParameter(p) && !ts.isIdentifier(p.name) ? [p] : []; }));
    const allNames = (n: ts.Node, only: (id: ts.Identifier) => boolean, all = new Set<string>()): Set<string> => { if (ts.isIdentifier(n) && only(n)) all.add(n.text); ts.forEachChild(n, (c) => { allNames(c, only, all); }); return all; };
    const canMove = (p: ts.ParameterDeclaration): boolean => {
      const o = p.parent as ts.FunctionLikeDeclaration, declares = (id: ts.Identifier): boolean => (id.parent as ts.NamedDeclaration).name === id;
      if (!handed.has(p) || !o.body || ts.isConstructorDeclaration(o) || o.asteriskToken || o.parameters.slice(o.parameters.indexOf(p) + 1).some((x) => x.initializer)) return false;
      const inside = allNames(o.body, declares);
      return ![...allNames(p.name, () => true)].some((x) => inside.has(x));
    };
    const nameless = (p: ts.ParameterDeclaration): ts.Identifier => f.createIdentifier(`${$}p${p.pos}`);
    const takenApart = (o: ts.FunctionLikeDeclaration): ts.Statement[] => o.parameters.filter(canMove).map((p) => f.createVariableStatement(undefined, [f.createVariableDeclaration(ts.visitNode(p.name, visit) as ts.BindingName, undefined, undefined, run("$S", spot("parameter", p), nameless(p)))]));
    /** Does `new` make objects of the function, as far as the lowering says? */
    const constructs = (o: ts.Node): boolean => r.lowered.program.fns[fnOf.get(o) ?? -1]?.makes === "objects";
    /** The function gets its name. */
    const soon = (o: ts.Node): boolean => constructs(o) && r.lowered.program.fns[fnOf.get(o)!]!.born?.includes("prototype") === true;
    const called = (o: ts.Node, e: ts.Expression, name?: string): ts.Expression => run(constructs(o) ? "$G" : "$F", at(o), e, ...(name !== undefined ? [f.createStringLiteral(name)] : soon(o) ? [f.createIdentifier("undefined")] : []), ...(soon(o) ? [f.createTrue()] : []));
    const itself = (o: ts.Node): ts.Expression => run("$S", spot("this", o), constructs(o) ? run("$B", at(o), f.createThis(), f.createMetaProperty(K.NewKeyword, f.createIdentifier("target"))) : f.createThis());
    const entry = (o: ts.FunctionLikeDeclaration): ts.Statement[] => [...(ts.isArrowFunction(o) ? [] : [itself(o)]), ...given(o)].map((e): ts.Statement => f.createExpressionStatement(e)).concat(takenApart(o));
    /** Functions and classes a list of statements declares get their names where the list begins, or after the class.
     *  `block`: the statements that share its scope (the clauses of a `switch` are one block). What was given goes to the
     *  start, or into a derived constructor's `super(...)`, and `this` after that: there is none before it, and TypeScript
     *  stores the parameter properties there only when nothing stands in front. (A `super(...)` inside of something else
     *  records the `this` itself, and TypeScript does not allow it where there is something to store.) */
    const statements = (ss: readonly ts.Statement[], block = ss, entry: ts.Statement[] = []): ts.Statement[] => {
      const first: ts.Statement[] = [], rest: ts.Statement[] = [];
      const c = ss[0]?.parent.parent, derived = c && ts.isConstructorDeclaration(c) && c.parent.heritageClauses?.some((h) => h.token === K.ExtendsKeyword);
      const made = derived ? ss.find((s) => ts.isExpressionStatement(s) && isSuper(s.expression)) : undefined;
      if (!derived) rest.push(...entry); else if (!made) rest.push(...given(c).map((e) => f.createExpressionStatement(e)));
      for (const s of block) if (ts.isFunctionDeclaration(s) && s.name && fnOf.has(s)) first.push(f.createExpressionStatement(called(s, f.createIdentifier(s.name.text))));
      for (const s of ss) {
        const v = ts.visitNode(s, visit) as ts.Statement;
        rest.push(v);
        // (what the first declaration of its name has made)
        if (makers.has(s) && (ts.isEnumDeclaration(s) || ts.isModuleDeclaration(s))) rest.push(f.createExpressionStatement(run("$M", f.createStringLiteral("obj"), at(s), f.createIdentifier(s.name.text))));
        if (derived && s === made) rest.push(f.createExpressionStatement(itself(c)));
      }
      return [...first, ...rest];
    };
    const visit = (o: ts.Node): ts.Node => {
      if (ts.isTypeNode(o) && !ts.isExpressionWithTypeArguments(o) || ts.isIndexSignatureDeclaration(o)) return o;
      // (`{ 1n: x }`: TypeScript reads it, and where NODE_ENV says that somebody develops it does not let it pass as a name)
      if (ts.isBigIntLiteral(o) && (ts.isBindingElement(o.parent) ? o.parent.propertyName : (o.parent as ts.NamedDeclaration).name) === o) return f.createStringLiteral(nameOf(o)!);
      if (ts.isBlock(o)) {
        return f.updateBlock(o, statements(o.statements, o.statements, o.parent && ts.isFunctionLike(o.parent) && fnOf.has(o.parent) ? entry(o.parent as ts.FunctionLikeDeclaration) : []));
      }
      if (ts.isModuleBlock(o)) return f.updateModuleBlock(o, statements(o.statements));
      if (ts.isCaseBlock(o)) {                       // what the first clause asks for may use a function of a later one
        const names = o.clauses.flatMap((c) => c.statements.flatMap((s) => (ts.isFunctionDeclaration(s) && s.name && fnOf.has(s) ? [called(s, f.createIdentifier(s.name.text))] : [])));
        const n = ts.visitEachChild(o, visit, ctx), first = n.clauses.find(ts.isCaseClause);
        return names.length && first ? f.updateCaseBlock(n, n.clauses.map((c) => (c === first ? f.updateCaseClause(first, f.createParenthesizedExpression(f.createCommaListExpression([...names, first.expression])), first.statements) : c))) : n;
      }
      if (ts.isCaseOrDefaultClause(o)) {
        const ss = statements(o.statements, o.parent.clauses.flatMap((c) => [...c.statements]));
        return ts.isCaseClause(o) ? f.updateCaseClause(o, ts.visitNode(o.expression, visit) as ts.Expression, ss) : f.updateDefaultClause(o, ss);
      }
      if (ts.isParameter(o) && handed.has(o)) {
        if (canMove(o)) return f.updateParameterDeclaration(o, undefined, o.dotDotDotToken, nameless(o), undefined, undefined, ts.visitNode(o.initializer, visit) as ts.Expression | undefined);
        blind ??= where(o);
      }
      if (ts.isArrowFunction(o) && !ts.isBlock(o.body) && fnOf.has(o)) {      // `(x) => e` becomes `(x) => { ...; return e; }`
        const body = f.createBlock([...entry(o), f.createReturnStatement(ts.visitNode(o.body, visit) as ts.Expression)]);
        return named(o, f.updateArrowFunction(o, o.modifiers, o.typeParameters, ts.visitNodes(o.parameters, visit) as ts.NodeArray<ts.ParameterDeclaration>, o.type, o.equalsGreaterThanToken, body));
      }
      const visited = ts.visitEachChild(o, visit, ctx);
      if (ts.isComputedPropertyName(o) && (fnOf.has(o.parent) || names(o.parent)) && nameOf(o) === undefined) return f.updateComputedPropertyName(o, run("$K", f.createStringLiteral(workedAt(o.parent)), (visited as ts.ComputedPropertyName).expression));
      // a class gets its name before anything that is static in it runs
      const n = !ts.isClassLike(o) || !classOf.has(o) ? visited : ((): ts.Node => {
        const c = visited as ts.ClassLikeDeclaration;
        const members = [f.createClassStaticBlockDeclaration(f.createBlock([f.createExpressionStatement(shows(o, f.createThis()))])), ...c.members], modifiers = lastBy(o, c.modifiers, o);
        return ts.isClassDeclaration(c) ? f.updateClassDeclaration(c, modifiers, c.name, c.typeParameters, c.heritageClauses, members) : f.updateClassExpression(c, modifiers, c.name, c.typeParameters, c.heritageClauses, members);
      })();
      if (ts.isClassElement(o) && ts.isClassLike(o.parent) && classOf.has(o.parent)) {
        const by = (m: { readonly modifiers?: ts.NodeArray<ts.ModifierLike> | undefined }): readonly ts.ModifierLike[] | undefined => lastBy(o, m.modifiers, o.parent as ts.ClassLikeDeclaration);
        if (ts.isMethodDeclaration(n) && n.body) return f.updateMethodDeclaration(n, by(n), n.asteriskToken, n.name, n.questionToken, n.typeParameters, n.parameters, n.type, n.body);
        if (ts.isGetAccessor(n)) return f.updateGetAccessorDeclaration(n, by(n), n.name, n.parameters, n.type, n.body);
        if (ts.isSetAccessor(n)) return f.updateSetAccessorDeclaration(n, by(n), n.name, n.parameters, n.body);
        if (ts.isAutoAccessorPropertyDeclaration(n)) return f.updatePropertyDeclaration(n, by(n), n.name, n.questionToken ?? n.exclamationToken, n.type, n.initializer);
      }
      if (ts.isFunctionExpression(o) || ts.isArrowFunction(o)) return named(o, n as ts.Expression);
      if (!ts.isExpression(o)) return n;
      let e = n as ts.Expression;
      if (ts.isOptionalChain(o) && apart(o)) { e = link(o, e); if (outer(o) === o) e = run("$X", f.createArrowFunction(undefined, undefined, [], undefined, undefined, e)); }
      const maker = ts.isCallExpression(o) && isSuper(o) ? ts.findAncestor(o, ts.isConstructorDeclaration) : undefined;
      if (maker && !maker.body!.statements.some((s) => ts.isExpressionStatement(s) && s.expression.pos <= o.pos && o.end <= s.expression.end && isSuper(s.expression)))
        return f.createParenthesizedExpression(f.createCommaListExpression([e, itself(maker)]));
      if (maker) {                                   // (`super(...(what was given, []), a, b)`: a and b may assign a parameter)
        const { expression, typeArguments, arguments: args } = e as ts.CallExpression, all = given(maker);
        return all.length ? f.createCallExpression(expression, typeArguments, [f.createSpreadElement(f.createParenthesizedExpression(f.createCommaListExpression([...all, f.createArrayLiteralExpression()]))), ...args]) : e;
      }
      if (!wraps(o)) { if (valueOf.has(o) && tests.has(o)) blind ??= where(o); return e; }
      const hidden = ts.isPropertyAccessExpression(o) && ts.isPrivateIdentifier(o.name) ? privateMethod(o.name) : undefined;
      if (hidden) e = called(hidden, e);
      if (ts.isNewExpression(o)) e = run("$N", at(o), e);
      const kind = makers.get(o);
      if (kind) e = run("$M", f.createStringLiteral(kind), at(o), e, ...(ts.isObjectLiteralExpression(o) ? [methods(o.properties)] : []));
      const same = argumentsAt.get(o);
      if (same) e = run("$M", f.createStringLiteral("obj"), at(same), e);
      const test = valueOf.has(o) ? tests.get(o) : undefined;
      if (test) e = run("$T", at(o), f.createArrayLiteralExpression(test.map((c) => f.createStringLiteral(c))), e);
      if (valueOf.has(o)) e = run("$S", spot("value", o), e);
      // the object of a call that may make an array (the library itself, in `Object.keys(x)`, has no value here)
      let c: ts.Node = o.parent;
      if ((ts.isPropertyAccessExpression(c) || ts.isElementAccessExpression(c)) && c.expression === o && valueOf.has(o)) {
        while (through(c.parent)) c = c.parent;
        if (ts.isCallExpression(c.parent) && c.parent.expression === c && makers.has(c.parent)) e = run("$O", at(c.parent), e);
      }
      return e;
    };
    const named = (o: ts.Expression, e: ts.Expression): ts.Expression => (fnOf.has(o) ? called(o, e, inferred(o)) : e);
    return f.updateSourceFile(file, statements(file.statements));
  };
  const out = ts.transform(r.file, [transform]);
  const text = ts.createPrinter().printFile(out.transformed[0]!);
  const prelude = `import { ${["S", "F", "G", "B", "C", "D", "K", "M", "N", "O", "Q", "T", "X", "Y", "Z"].map((x) => `$${x} as ${$}${x}`).join(", ")} } from "./recorder.mjs";\n${stopsOf(r, numbers).map((s) => `${$}Y([${JSON.stringify(s)}]);\n`).join("")}`;
  return { text: prelude + javascript(text).replace(/^#!.*/, ""), spots, blind };       // (a `#!` is one only on the first line)
}

/** The expressions that stand for tests, each with the classes that it lets through: as the recorder tells them, with those
 *  below. */
function testsOf({ lowered: l }: Result): Map<ts.Node, string[]> {
  if (!l.tested) return new Map();
  const { classes } = l.program, isSub = (c: number, of: number): boolean => { for (let q: number | null = c, n = 0; q !== null && n <= classes.length; q = classes[q]!.parent, n++) if (q === of) return true; return false; };
  const names = new Map([...l.classOf].map(([n, c]): [number, string] => [c, where(n)]));
  for (const [c, of] of l.copies) names.set(c, names.get(of)!);
  return new Map(l.places.flatMap((p): [ts.Node, string[]][] => {
    if (p.kind === "nonnull") return p.throws ? [] : [[p.node, ["!"]]];
    if (p.numbers) return [[p.node, [...p.numbers.members.map((k) => `= ${k}`), ...p.numbers.flags.map((f) => `& ${~f}`), ...p.numbers.ranges.map((r) => `[ ${r.join(" ")}`), ...(p.numbers.undef ? ["undefined"] : []), ...(p.numbers.null ? ["null"] : [])]]];
    const cs = (p.kind === "claim" || p.kind === "given") && p.goal !== undefined ? classGoals(l.program, p.goal) : undefined;
    if (!cs) return [];
    const allowed = classes.flatMap((k, c) => (cs.some((g) => isSub(c, g)) ? [names.get(c) ?? k.name] : []));
    if (tyAcceptsNullish(l.program, p.goal!, "undef")) allowed.push("undefined");
    if (tyAcceptsNullish(l.program, p.goal!, "null")) allowed.push("null");
    return [[p.node, allowed]];
  }));
}

/** What the recorder is told of the places behind which not everything stands (`stopping`): for the spot of what gets there, and for that of what
 *  is read from behind it (`true`), what passes. A class is told by where it stands. */
function stopsOf({ lowered: l }: Result, spots: ReadonlyMap<string, number>): [spot: number, behind: boolean, ways: unknown, of: number][] {
  if (!l.stops.size) return [];
  const { classes, fns } = l.program;
  const names = new Map([...l.classOf].map(([n, c]): [number, string] => [c, where(n)])), out: [number, boolean, unknown, number][] = [];
  for (const [c, of] of l.copies) names.set(c, names.get(of)!);
  // (one place may be what several expressions give: whoever reads a variable reads its place. What gets to a stop is what stands nearest to
  //  where that is written. A test that has been passed gives what has been tested)
  const nodes = new Map<number, ts.Node[]>(), copied = new Map<number, [from: number, at: ts.Node][]>();
  const nearest = (ns: readonly ts.Node[], to: ts.Node | undefined): readonly ts.Node[] => {
    for (let n = to; n; n = n.parent) { const its = ns.filter((x) => { while (x && x !== n) x = x.parent; return x === n; }); if (its.length) return its; }
    return ns;
  };
  for (const [n, q] of l.valueOf) push(nodes, q, [n]);
  for (const [f, fn] of fns.entries()) for (const [n, i] of fn.code.entries()) if (i[0] === "copy" || i[0] === "assume") push(copied, i[1], [[i[2], l.at[f]![n]!]]);
  for (const [first, { behind, ways }] of l.stops) {
    const told = ways.map((w) => w.map((t) => (t[0] === "inst" ? ["inst", names.get(t[1]) ?? classes[t[1]]!.name] : t))), at = (what: "value" | "parameter", n: ts.Node, back: boolean): void => { const s = spots.get(`${what} ${where(n)}`); if (s !== undefined) out.push([s, back, told, first]); };
    const { kind, node } = l.places[first]!;
    if (kind === "parameter") at("parameter", node, false);
    for (const n of nodes.get(behind) ?? []) at("value", n, true);
    const met = new Set<number>(), from = (q: number, by?: ts.Node): void => { const ns = nodes.get(q); if (ns) for (const n of nearest(ns, by)) at("value", n, false); else if (!met.has(q)) { met.add(q); for (const [x, n] of copied.get(q) ?? []) from(x, n); } };
    // (what the library answers is what the call gives, though it be the list that `fill` has been called of: that one may be something else, too)
    if (kind === "answer") at("value", node, false); else from(first);
  }
  return out;
}

/** What lets Node run a program of several modules as TypeScript translates them, each by itself. */
export const MODULES = fileURLToPath(new URL("modules.mjs", import.meta.url));
/** Gives what it has kept of a run by all that the run depends on, or else what `make` gives now, and keeps that if it is
 *  `sure`. (The tests run the same programs again and again.) */
export type Keeper = <T>(by: readonly string[], make: () => T, sure: (made: T) => boolean) => T;
/** Runs the program under Node, as it is, with what stands where recorded, and as Node itself translates it. */
export function record(r: Result, timeout = 20_000, keep: Keeper = (_by, make) => make()): Recording {
  const { text, spots, blind } = instrument(r), source = r.file.text, all = joinOf(r.file);
  return keep([RECORDER, text, source, ...(all?.files ?? []).flatMap((f) => [f.fileName, f.text])], () => ({ ...ran(r, text, spots, timeout), ...(blind !== undefined && { blind }) }), (made) => made.failed === undefined && !made.changed && !made.apart);
}
/** The folders that the file is in, the innermost first. */
const above = (path: string): string[] => { const d = dirname(path); return d === path ? [] : [d, ...above(d)]; };
function ran(r: Result, text: string, spots: string[], timeout: number): Recording {
  const dir = mkdtempSync(join(tmpdir(), "touchstone-"));
  try {
    const out = join(dir, "seen.json"), source = r.file.text, all = joinOf(r.file);
    const start = (...args: string[]): ReturnType<typeof spawnSync> => spawnSync(process.execPath, ["--no-warnings", ...args, out], { encoding: "utf8", timeout, maxBuffer: 1 << 30, env: { ...process.env, ...(all && { TOUCHSTONE_JSX: JSON.stringify(all.options) }) } });
    const run = (name: string, text: string): ReturnType<typeof spawnSync> => { writeFileSync(join(dir, name), text); return start(join(dir, name)); };
    writeFileSync(join(dir, "recorder.mjs"), RECORDER);
    // (it finds the packages that the program finds)
    const packages = above(resolve(r.file.fileName)).map((d) => join(d, "node_modules")).find((d) => existsSync(d));
    if (packages !== undefined) symlinkSync(packages, join(dir, "node_modules"));
    const p = run("program.mjs", text);
    const error = String(p.stderr ?? "").split("\n").find((l) => /^(Uncaught )?\w*Error\b|^Thrown/.test(l)) ?? `exit status ${p.status}`;
    if (!existsSync(out)) return { stood: [], held: [], failed: error, ended: undefined, changed: false, otherwise: false, apart: false };
    const [stood, held, threw, stopped] = JSON.parse(readFileSync(out, "utf8")) as [string[], string[], string | null | undefined, number | undefined];
    // (with the tests it is another program than the one that Node or its modules would make of the text)
    const plain = run("plain.mjs", javascript(source)), own = r.lowered.tested ? undefined : nodes(source, "strip") ?? nodes(source, "transform"), self = own === undefined ? plain : run("own.mjs", own);
    // (what it prints may have a name in it that was given where they became one text)
    // (one alone may be no file, but a text that somebody has at hand)
    const alone = all?.files.length === 1 ? join(dir, basename(r.file.fileName)) : r.file.fileName;
    if (alone !== r.file.fileName) writeFileSync(alone, all!.files[0]!.text);
    const modules = !all || r.lowered.tested ? undefined : start("--import", MODULES, alone), known = (t: unknown): string => String(t).replace(/[\w$]+/g, (w) => all?.names.get(w) ?? w);
    return { stood: stood.map((s) => { const i = s.indexOf(" "); return [spots[Number(s.slice(0, i))]!, JSON.parse(s.slice(i + 1)) as Sight]; }), held: held.map((s) => JSON.parse(s) as Recording["held"][number]),
      ...(threw && { threw }), ...(typeof stopped === "number" && { stopped: spots[stopped]! }), failed: undefined, ended: p.status === 0 ? undefined : error, changed: !threw && (plain.stdout !== p.stdout || plain.status !== p.status), otherwise: plain.stdout !== self.stdout || plain.status !== self.status,
      apart: modules !== undefined && (known(modules.stdout) !== known(plain.stdout) || modules.status !== plain.status) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** The functions of the library's by the names that a run has for them. */
const ALL_CLASSES = [...libraryClasses, ...nodeClasses];
const THEIR_FUNCTIONS: ReadonlySet<string> = new Set([...LIBRARY_FUNCTIONS, ...SETTERS, ...ALL_CLASSES.flatMap(([name, c]) => [...(c.getters ?? []).map(([k]) => k), ...c.methods.flatMap(([ks]) => ks)].map((k) => `${name === BIGINT_STATS ? "node:fs.Stats" : name}.${k}`))]);
/** The arrays of numbers that there are, and what looks at one. */
const VIEWS: Sight[] = [...NUMBERS, "Buffer", "BigInt64Array", "BigUint64Array", "DataView"].map((k) => ["nums", k]);
/** What comes from outside, be it an array, numbers, an iterator or an instance of the library's own, or a function of the
 *  library's, whoever has it there. */
const OUTSIDE: Sight[] = [["outside"], ...VIEWS, ["arr", "?"], ["step"], ...ALL_CLASSES.map(([name]): Sight => ["inst", name]), ...[...THEIR_FUNCTIONS].map((name): Sight => ["fn", name])];
/** And one of the library's own things. Code from outside hands them to nobody, so whatever may be one the certificate has to say it
 *  of: what the program puts there changes what others find. */
const SHARED: Sight[] = [...OUTSIDE, ["theirs"], ...ALL_CLASSES.flatMap(([name]): Sight[] => [["cls", name], ["proto", name]])];

/** The certificate's values as a run may show them. */
function sights(l: Lowered, proof: Proof): (v: AVal) => Sight[] {
  const fns = new Map<number, Where>(), classes = new Map<number, Where>(), { program: p } = l;
  for (const [n, f] of l.fnOf) fns.set(f, where(n));
  for (const [n, fs] of l.pairs) for (const f of fs) fns.set(f, where(n));
  for (const [n, c] of l.classOf) classes.set(c, where(n));
  for (const [c, of] of l.copies) classes.set(c, classes.get(of)!);
  // (what several methods of a class of the library's do alike is written once, and a run names the one that it saw)
  const alike = new Map<number, Sight[]>();
  for (const c of p.classes) if (c.library) for (const [k, kind, f] of c.members) if (kind === "method" && f !== null) push(alike, f, [["fn", `${c.name === BIGINT_STATS ? "node:fs.Stats" : c.name}.${k}`]]);
  const { vals, sets, links } = proof.cert, linked = new Map(links.map(([v, s]) => [String(vals[v]), sets[s]!.map((w) => vals[w]!)]));
  const made = (v: AVal): Sight[] => {
    switch (v[0]) {
      // (what settles a promise is a function that Node makes for it)
      case "fn": { const own = fns.get(v[1]), name = p.fns[v[1]]!.name; return own === undefined && (l.extendedHave.has(v[1]) || [MADE, OF_ALL, OF_FUNCTIONS, OF_ARRAYS].includes(name)) ? [["outside"]] : [["fn", own ?? name], ...(alike.get(v[1]) ?? [])]; }
      case "cls": return [["cls", classes.get(v[1]) ?? p.classes[v[1]]!.name]];
      case "proto": return [["proto", classes.get(v[1]) ?? p.classes[v[1]]!.name]];
      case "inst": case "obj": case "arr": {
        const { f, n } = proof.madeAt(v[0] === "inst" ? v[2] : v[1]), node = l.at[f]![n]!, at = where(node), i = p.fns[f]!.code[n]!;
        // (a function's `prototype`, and what `new` makes of a function: which one it was a run says by what the object is)
        if (v[0] === "obj" && i[0] === "fn") return [["proto", fns.get(i[2])!]];
        if (v[0] === "obj" && i[0] === "new") return proof.at(i[2]).flatMap(({ value }): Sight[] => (value[0] === "fn" && fns.has(value[1]) ? [["inst", fns.get(value[1])!]] : []));
        // (an object of the library's is what an iterator's `next()` gives; the rest of an object is made by no expression)
        // (and an enum's or a namespace's has no name before all of its members are there)
        if (v[0] === "obj" && (ts.isEnumDeclaration(node) || ts.isModuleDeclaration(node))) return [["obj", at], ["outside"]];
        if (v[0] === "obj") return l.library.has(f) ? [["step"], ["outside"]] : l.makers.get(node) === "obj" || l.argumentsAt.has(node) ? [["obj", at]] : [["outside"]];
        if (v[0] === "arr") return ts.isArrayLiteralExpression(node) ? [["arr", at]] : [["arr", at], ["arr", "?"]];
        const own = classes.get(v[1]), name = p.classes[v[1]]!.name;
        if (name === BIGINT_STATS) return [["outside"]];
        // (a cloned collection, an error, what `move` gives, or a Node built-in instance may be inside an array/result, or come from another name:
        //  then no expression names the new instance)
        if (own === undefined && (name === "ArrayBuffer" || name === "SharedArrayBuffer" || name === "URLSearchParams" || OF_THE_WEB.includes(name) || nodeClasses.has(name) || ((CLONED_CLASSES.includes(name) || ERRORS.includes(name) || STACKS.includes(name) || name === "URL") && !ts.isNewExpression(node)))) return [["inst", name], ["inst", `${name} ${at}`]];
        // (a promise that no expression of the program makes is made by Node, which nobody here sees; one that a function of
        //  the library makes there may be what it gives, or be in that)
        if (name === PROMISE && !ts.isNewExpression(node)) return l.makers.has(node) && !ts.isSourceFile(node) ? [["inst", name], ["inst", `${name} ${at}`]] : [["inst", name]];
        return own !== undefined ? [["inst", own]] : name === EACH || name === HELPER || name === GENERATOR || name === ASYNC_GENERATOR ? [["inst", name]] : [["inst", `${name} ${at}`]];
      }
      case "nums": return numbersOf(v, proof)?.map((k) => ["nums", k]) ?? VIEWS;
      // (an array, or an iterator, of the library's own)
      case "outside": case "typed": return OUTSIDE;
      case "shared": return SHARED;
      default: return [v];
    }
  };
  // (what inherits from another class's prototype before anybody has looked at it is an instance of that class to a run, whichever
  //  class has made it: `Reflect.construct(A, [], B)`, and so it is where it inherits from an instance of that. Where it inherits from none, from
  //  another object or from a function, nobody has made it)
  return (v) => [...made(v), ...(linked.get(String(v)) ?? []).flatMap((w): Sight[] => made(w).flatMap((s): Sight[] => (s[0] === "proto" || s[0] === "inst" ? [["inst", s[1]]] : s[0] === "arr" ? [] : [["outside"]])))];
}
/** Is the value one of these? (A literal is, where any primitive of its kind is, or any number of which a test has said what
 *  holds of it; and the other way round.) */
function among(v: Sight, vs: Sight[]): boolean {
  const same = (a: Sight): boolean => a.length === v.length && a.every((x, i) => x === v[i]);
  if (v[0] === "const") return vs.some((a) => same(a) || (a[0] === "prim" && a[1] === v[1] && (answers(a as AVal) ?? []).every(([b, ...t]) => says(Number(v[2]), t) === b)));
  if (v[0] === "prim") return vs.some((a) => (a[0] === "prim" || a[0] === "const") && a[1] === v[1]);
  // (for the constructor of the class, which runs for it, it is an instance as any other)
  if (v[0] === "below") return vs.some((a) => a[0] === "outside" || (a[0] === "inst" && `${a[1]} `.startsWith(`${v[1]} `)));
  return vs.some(same);
}
const push = <K, V>(m: Map<K, V[]>, k: K, vs: V[]): void => { const a = m.get(k); if (a) a.push(...vs); else m.set(k, vs); };

/** What the run showed and the certificate does not have. */
export function compare(r: Result, seen: Recording): Miss[] {
  const l = r.lowered, { cert } = r.proof, look = sights(l, r.proof), places = new Map<string, number>(), nodes = new Map<string, ts.Node>(), out: Miss[] = [];
  const shown: Sight[][] = [], sight = (i: number): Sight[] => (shown[i] ??= look(cert.vals[i]!));
  // (one list of values is that of thousands of names: they are put together where a run has seen something, and once)
  const lists: Sight[][] = [], values = (s: number): Sight[] => (lists[s] ??= cert.sets[s]!.flatMap(sight));
  const place = (what: string, n: ts.Node, q: number): void => { places.set(`${what} ${where(n)}`, q); nodes.set(`${what} ${where(n)}`, n); };
  for (const [n, q] of l.valueOf) place("value", n, q);
  for (const [n, f] of l.fnOf) {
    const fn = l.program.fns[f]!;
    place("this", n, l.thisOf.get(n) ?? fn.self);
  }
  for (const [q, p] of l.places.entries()) if (p.kind === "parameter") place("parameter", p.node, q);
  // (nothing is put there that tests `x!` where JavaScript throws by itself: so undefined is seen there before it does, and around it. Of `x!!`
  //  the inner one says what stands there)
  for (const [q, p] of [...l.places.entries()].reverse()) if (p.throws) for (let n = p.node; ts.isNonNullExpression(n) || ts.isParenthesizedExpression(n); n = n.parent) place("value", n, q);
  // (a text is spelled as the certificate has it)
  const spelled = (v: Sight): Sight => (v[0] === "const" ? ["const", v[1], spell(v[2])] : v);
  const made = new Map<Where, ts.Node>();
  const walk = (n: ts.Node): void => { if (ts.isFunctionLike(n) || ts.isClassLike(n) || ts.isObjectLiteralExpression(n) || ts.isArrayLiteralExpression(n) || ts.isCallExpression(n) || ts.isNewExpression(n) || ts.isParameter(n) || ts.isEnumDeclaration(n) || ts.isModuleDeclaration(n)) made.set(where(n), n); ts.forEachChild(n, walk); };
  walk(r.file);
  const tell = (v: Sight): string => {
    const [, lib, at] = (v[0] === "inst" || v[0] === "cls" || v[0] === "proto" || v[0] === "fn" || v[0] === "below") && /^([^\d ][^ ]*)(?: (.*))?$/.exec(v[1]) || [];
    const n = v[0] === "fn" || v[0] === "cls" || v[0] === "proto" || v[0] === "inst" || v[0] === "obj" || v[0] === "arr" || v[0] === "below" ? made.get(at ?? v[1]) : undefined, name = lib ?? (n && (n as ts.NamedDeclaration).name?.getText(r.file));
    switch (v[0]) {
      case "undef": return "undefined";
      case "null": return "null";
      case "const": return v[1] === "str" ? JSON.stringify(v[2]) : v[1] === "big" ? `${v[2]}n` : v[2];
      case "prim": return { num: "a number", str: "a string", bool: "a boolean", big: "a bigint", sym: "a symbol" }[v[1]];
      case "fn": return `the function ${name ?? "(function)"}`;
      case "cls": return `the class ${name ?? "(class)"}`;
      case "proto": return `the prototype of ${name ?? "(class)"}`;
      case "inst": return at && n ? `the ${name} made at ${position(n)}` : name ?? "(class)";
      case "obj": case "arr": return `the ${v[0] === "obj" ? "object" : "array"} made at ${n ? position(n) : "?"}`;
      case "below": return `something from outside that has the prototype of ${name ?? "(class)"}`;
      case "step": return "what an iterator gave";
      case "nums": return `${v[1].startsWith("I") ? "an" : "a"} ${v[1]}`;
      case "outside": return "something from outside the program";
      case "theirs": return "one of the library's own things";
    }
  };
  if (seen.blind !== undefined) return [];
  // (and what stopped has to have done so where the answer has an open place, or one of which it says that not all of the type was asked for)
  if (seen.stopped !== undefined && !stopsOf(r, new Map([[seen.stopped, 0]])).some(([, , , of]) => r.goals.some((g) => g.id === of && (g.verdict === "open" || g.verdict === "in part")))) out.push({ seen: "something of another kind", at: whereItIs(r, seen.stopped), where: "what stands there" });
  // (a test that has thrown has to be one of those that the answer asks for. It may let something else through, and be open)
  if (seen.threw !== undefined) for (const g of r.goals) if (where(g.place.node) === seen.threw && (g.place.kind === "claim" || g.place.kind === "given" || g.place.kind === "nonnull") && g.verdict !== "tested" && g.verdict !== "open") out.push({ seen: "something else", at: position(g.place.node), where: `\`${g.place.name}\``});
  const handed = l.elsewhere.length ? r.proof.at(l.program.given).flatMap((h) => sight(h.id)) : [];
  for (const [s, v] of seen.stood) {
    const q = places.get(s), n = nodes.get(s), what = s.slice(0, s.indexOf(" "));
    // (and where the program puts something on what comes from outside a function of the library's may have it: `Meant.puts`)
    // (what the module has from elsewhere may be one of the library's own things, or a function of the library's: `console` and what is in it)
    const there = q === undefined ? [] : r.proof.at(q), told = l.elsewhere.length > 0 && there.some((h) => h.value[0] === "typed"), put = l.puts && !told && what === "value" && v[0] === "fn" && THEIR_FUNCTIONS.has(v[1]) && !there.some((h) => h.value[0] === "outside" || h.value[0] === "shared");
    // (what somebody of whom only the types are known has got of the program's is one of theirs when it comes back: whatever they do with it they may do then as well)
    const back = there.some((h) => h.value[0] === "typed") && handed.some((s) => among(v, [s])) || told && v[0] === "theirs";
    if (q !== undefined && !put && (back || among(spelled(v), there.flatMap((h) => sight(h.id))))) continue;
    const text = n ? n.getText(r.file).replace(/\s+/g, " ").slice(0, 60) : "";
    out.push({ seen: tell(v), at: n ? position(n) : s, where: !n ? "an expression that is not written down" : what === "value" ? `\`${text}\`` : what === "this" ? `\`this\` of \`${(n as ts.NamedDeclaration).name?.getText(r.file) ?? "(function)"}\`` : `the parameter \`${text}\`` });
  }
  // (an array has an element at its index, or with those that may stand at any, and the rest under its name, or with what may
  //  stand under any; another thing keeps apart what it has been given under numbers that nobody knew)
  const inside = new Map<string, number[]>(), key = (holder: Sight, k: string | null): string => JSON.stringify([holder, k]);
  // (under each name that the holder may have in a run)
  for (const [h, k, s] of cert.field) for (const x of sight(h)) push(inside, key(x, k), [s]);
  for (const [h, s] of cert.elems) for (const x of sight(h)) push(inside, key(x, null), [s]);
  // (and what it may have under every name but these)
  const but = new Map<string, Set<string>[]>();
  for (const [h, ks] of cert.apart) for (const x of sight(h)) push(but, key(x, OTHER), [new Set(ks)]);
  const others = (h: Sight, k: string): string[] => (but.get(key(h, OTHER))?.some((ks) => !ks.has(k)) ? [OTHER] : []);
  // (nobody says what something from outside holds)
  for (const [h, k, v] of seen.held) {
    if (h[0] === "inst" && (libraryClasses.has(h[1]) || nodeClasses.has(h[1]))) continue;
    // (what somebody of whom only the types are known has put there may be one of the program's, as above)
    const there = new Set([spell(k), ...(h[0] === "arr" && !namesElement(spell(k)) ? [arrayKeeps(spell(k)) ? ANY_NAME : TAKEN] : [null, ...(h[0] !== "arr" && namesElement(spell(k)) ? [NUMBERED] : [])]), ...others(h, spell(k)), ...(inside.has(key(h, spell(k))) ? [] : [UNSAID])].flatMap((at) => inside.get(key(h, at)) ?? [])), some = (is: (all: Sight[]) => boolean): boolean => [...there].some((s) => is(values(s)));
    if (some((all) => among(spelled(v), all)) || some((all) => all.some((x) => x[0] === "outside")) && handed.some((x) => among(v, [x]))) continue;
    out.push({ seen: tell(v), at: h[0] === "obj" || h[0] === "arr" ? position(made.get(h[1]) ?? r.file) : "-", where: h[0] === "arr" ? `element ${k} of ${tell(h)}` : k === KEYS || k === VALUES ? `a ${k === KEYS ? "key" : "value"} in ${tell(h)}` : `\`.${k}\` of ${tell(h)}` });
  }
  return out;
}

export function observe(r: Result, timeout?: number, keep?: Keeper): Observation {
  const seen = record(r, timeout, keep), { stood, held, threw, blind, stopped, ...outcome } = seen, at = (w: string | undefined): string | undefined => (w === undefined ? undefined : whereItIs(r, w));
  return { ...outcome, values: stood.length + held.length, misses: compare(r, seen), threw: at(threw), blind: at(blind), stopped: at(stopped) };
}
/** Where that is: what a spot says, or the place alone. */
function whereItIs(r: Result, told: string): string {
  const by = told.replace(/^(value|this|parameter) /, ""), n = [...testsOf(r).keys(), ...r.lowered.valueOf.keys(), ...r.lowered.places.map((p) => p.node)].find((n) => where(n) === by);
  return n ? position(n) : by;
}
