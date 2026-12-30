// Thousands of small random programs, many in one file.
//     node tests/snippets/run.mjs GRAMMAR [BATCHES] [SEED] [PER_BATCH] [WHERE]
//
// What `see(N, e)` is given when the file runs is held against what the prover says can stand at e. Every object comes
// from a class of its own, so that one that is missing shows: in a certificate of few classes the same class from
// elsewhere hides it. (The kernel is not asked. The prover's answer is the least set that it would accept.)
//
// GRAMMAR is one of the files beside this one: flow (what is known after a test), names (scopes), data (objects, arrays,
// conversions), classes, mixed (all of it, one inside of the other), anew (classes that every call makes again, and what
// extends the library's), keys (names made at run time, and what the library makes of objects), narrow (a property between a
// test of it and the next read), returned (the classes, with constructors that return something), based (those that extend what an expression gives), asked (what a
// test says of a tag, of a number or by a function), flags (numbers whose bits say what a thing is), born (what an
// instance has when code first sees it), called (functions called with a `this` that is given to them), linked (prototypes that change), made (what `new` makes of functions, and what is put on them), shown (what
// printing asks for), worked (members under names that are worked out, the library's symbols, `arguments`), handed (what goes to
// code that nobody has read and what comes from there, and proxies: with few in a batch, as every batch is cut that hands
// something out), yields (generators), spaces (namespaces and enums), decorated (classes with decorators), titled (what stands under `name` and `length`), awaits (promises and async functions) or streams (async generators and `for await`). WHERE says
// in what each snippet is written, where that is not a function of its own: one of `WHERE` below, or `all` for a batch in each.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isGeneratorObject, isProxy } from "node:util/types";
import vm from "node:vm";
import { Console } from "node:console";
import { Writable } from "node:stream";
import ts from "typescript";
import { load, mistaken, named as unruled } from "../../src/check.ts";
import { BEHIND } from "../../src/ir.ts";
import { ASYNC_GENERATOR, EACH, ERRORS, GENERATOR } from "../../src/library.ts";
import { lower } from "../../src/lower.ts";
import { prove } from "../../src/prove.ts";
import { answers, mayNumber } from "../../src/tables.ts";
import "../sparing.ts";
// (a promise that a snippet rejects and nobody catches is no fault of the snippet's)
process.on("unhandledRejection", () => { });
const grammar = process.argv[2] ?? "flow", FEW = 4, per = Number(process.argv[5] ?? (grammar === "handed" ? FEW : 120));
const { Maker, HEAD: OWN, PRINTS = false } = await import(`./${grammar}.mjs`);
// (what is printed goes nowhere, and Node looks at it all the same where that is asked for)
const nowhere = new Writable({ write(_text, _as, done) { done(); } }), quiet = PRINTS ? new Console(nowhere, nowhere) : { log() { }, error() { } };

class Random {
  constructor(seed) { this.s = seed >>> 0; }
  next() { let t = (this.s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  below(n) { return Math.floor(this.next() * n); }
  chance(p) { return this.next() < p; }
  pick(xs) { return xs[this.below(xs.length)]; }
}
const HEAD = OWN ?? `let fuel = 0;
const tick = (): void => { if (--fuel < 0) throw new Error("fuel"); };
const see = (_id: number, _v: any): void => { };
class P { t: any; own: any; }
class A extends P { t: any = "a"; }
class B extends P { t: any = "b"; }
class D extends A { }
enum E { a = "a", b = "b" }
`;
/** The function `s<i>`, whose text ends in the body `b`, as something else that `s<i>(1)` calls. */
const WHERE = {
  function: (i, b) => `function s${i}(n: number): any { ${b} }`,
  constructor: (i, b) => `class Z${i} { r: any; constructor(n: number) { const run = (): any => { ${b} }; this.r = run(); } } class Y${i} extends Z${i} { } class X${i} extends Z${i} { constructor(n: number) { super(n); } } function s${i}(n: number): any { if (n < 0) return; const r = new Z${i}(n).r; new Y${i}(n); new X${i}(n); return r; }`,
  hoisted: (i, b) => `class Z${i} { r: any; constructor(n: number) { function run(): any { ${b} } this.r = run(); } } class Y${i} extends Z${i} { constructor(n: number, m: any = (() => super(n))()) { void m; } } function s${i}(n: number): any { if (n < 0) return; new Y${i}(n); return new Z${i}(n).r; }`,
  method: (i, b) => `class Z${i} { run(n: number): any { ${b} } } function s${i}(n: number): any { return new Z${i}().run(n); }`,
  literal: (i, b) => `const z${i}: any = { run(n: number): any { ${b} } }; function s${i}(n: number): any { return z${i}.run(n); }`,
  field: (i, b) => `class Z${i} { run = (n: number): any => { ${b} }; } function s${i}(n: number): any { return new Z${i}().run(n); }`,
  parameter: (i, b) => `function s${i}(n: number, run = (): any => { ${b} }): any { return run(); }`,
  initializer: (i, b) => `let n${i} = 0; class Z${i} { r = ((n: number): any => { ${b} })(n${i}); } function s${i}(n: number): any { const was = n${i}; n${i} = n; try { return new Z${i}().r; } finally { n${i} = was; } }`,
  block: (i, b) => `function s${i}(n: number): any { const o = ((k: number): any => { if (k < 0) return; const n = k; { ${b} } }); return o(n); }`,
  target: (i, b) => `function s${i}(n: number): any { const h: any = { q: 0 }; (((): any => { const run = (): any => { ${b} }; h.r = run(); return h; })()).q += 1; return h.r; }`,
};
const where = process.argv[6] ?? "function";
function moved(s, i, to) {
  if (to === "function") return s;
  const start = `function s${i}(n: number): any { `, at = s.text.indexOf(start);
  return { ...s, text: s.text.slice(0, at) + WHERE[to](i, s.text.slice(at + start.length, -1)) };
}
const dir = mkdtempSync(join(tmpdir(), "touchstone-snippets-")), file = join(dir, "snippets.ts");
/** What the library has itself in the place where a batch runs, with its name in a certificate. */
const THEIRS = `(() => {
  const all = new Map(), own = (x, k) => { for (; (typeof x === "object" || typeof x === "function") && x !== null && !all.has(x); x = Object.getPrototypeOf(x)) { all.set(x, k ?? "shared"); for (const d of Object.values(Object.getOwnPropertyDescriptors(x))) { own(d.value); own(d.get); own(d.set); } } };
  const classes = Object.entries(Object.getOwnPropertyDescriptors(globalThis)).filter(([, d]) => typeof d.value === "function" && d.value.prototype);
  for (const [k, d] of classes) if (k !== "Object" && !all.has(d.value.prototype)) { const up = Object.getPrototypeOf(d.value.prototype); own(up); own(d.value.prototype, "proto " + k); }
  for (const x of [(function* () { })(), (async function* () { })()]) own(Object.getPrototypeOf(Object.getPrototypeOf(x)), "proto " + (Symbol.iterator in x ? "${GENERATOR}" : "${ASYNC_GENERATOR}"));
  for (const x of [globalThis, new Map().keys(), new Set().keys(), [].keys(), ""[Symbol.iterator](), [].keys().map((x) => x), "".matchAll(/./g), (async () => { })]) own(Object.getPrototypeOf(x));
  for (const [, d] of Object.entries(Object.getOwnPropertyDescriptors(globalThis))) own(d.value);
  return all;
})()`;

/** (Where what one snippet does may be done to all of a batch, that is more than is worth waiting for: half of the batch is less
 *  than half of that.) */
const proven = (l, room = grammar === "handed" ? 2_000_000 : Infinity) => prove(l.program, { ...l, room, most: room });
/** Does the program put something of its own on one of the library's things? That is looked for everywhere then. (Every other batch does.) */
let more = false;
/** The snippets with what each `see` saw that the certificate lacks; undefined for a batch that is refused. */
function run(snippets) {
  const text = HEAD + (more ? "(Math as any).more = 1;\n" : "") + snippets.map((s) => `${s.text}\nfuel = 60; try { ${s.call}; } catch { }`).join("\n") + "\nexport {};\n";
  writeFileSync(file, text);
  const { program, source } = load(file);
  if (source.parseDiagnostics.length) return { refused: "parse: " + source.parseDiagnostics.map((d) => ts.flattenDiagnosticMessageText(d.messageText, " ") + " at " + JSON.stringify(text.slice(Math.max(0, d.start - 60), d.start + 20)))[0] };
  // (whatever has gone to code from outside may be found in all of the rest: one such snippet would hide what many others lack)
  const many = snippets.length > FEW && { refused: "they are too many for one that hands something out" };
  let l = lower(program, source);
  if (l.meets && many) return many;
  let proof = proven(l, many ? 1_000_000 : undefined);
  // (`check` in src/check.ts does the same)
  for (let again; (again = mistaken(l, proof)); proof = proven(l)) {
    if (many) return many;
    l = lower(program, source, again);
  }
  if (!proof.finished) return { refused: "more than there is room for" };
  if (proof.gaps.length) return { refused: proof.gaps.map((g) => `${g.why} in ${l.at[g.f][g.n].getText(source).slice(0, 80)}`)[0], line: source.getLineAndCharacterOfPosition(l.at[proof.gaps[0].f][proof.gaps[0].n].getStart(source)).line };
  for (const g of unruled(l, proof, source)) return { refused: `${g.why} in ${g.node.getText(source).slice(0, 80)}` };
  // what the certificate has at each `see`
  const has = new Map();
  // (what an iterator gives is itself here, and an object in Node)
  // (a proxy that is followed is an object that knows what it stands for)
  const name = (v) => (v[0] === "obj" && l.program.shapes[v[2] ?? 0]?.includes(BEHIND) ? ["proxy"] : v[0] === "inst" ? (l.program.classes[v[1]].name === EACH ? ["Iterator", "obj"] : ERRORS.includes(l.program.classes[v[1]].name) ? ["outside"] : [l.program.classes[v[1]].name]) : v[0] === "proto" ? [`proto ${l.program.classes[v[1]].name}`] : [v[0] === "const" || v[0] === "prim" ? "prim" : v[0] === "cls" ? "fn" : v[0]]);
  const walk = (n) => {
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === "see" && n.arguments.length === 2 && ts.isNumericLiteral(n.arguments[0])) {
      const set = new Set();
      const q = l.valueOf.get(n.arguments[1]);
      set.prims = [];
      if (q !== undefined) for (const { value } of proof.at(q)) { if (value[0] === "const" || value[0] === "prim") set.prims.push(value); else for (const k of name(value)) set.add(k); }
      has.set(Number(n.arguments[0].text), set);
    }
    ts.forEachChild(n, walk);
  };
  walk(source);
  // what it is given when the program runs
  const js = ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText.replace(/^export \{\};?$/m, "");
  // (of an object whose prototype changes its class says what it is as it makes it, and an own `$` that it is none's)
  const saw = new Map(), known = new WeakMap(), place = vm.createContext({ }, { microtaskMode: "afterEvaluate" }), theirs = vm.runInContext(THEIRS, place);
  const kind = (v) => (v === undefined ? "undef" : v === null ? "null" : isProxy(v) ? "proxy" : known.get(v) === "outside" ? "outside" : isGeneratorObject(v) ? GENERATOR : typeof v === "object" && theirs.has(v) ? theirs.get(v) : typeof v === "object" && theirs.get(Object.getPrototypeOf(v)) === `proto ${GENERATOR}` ? `proto ${GENERATOR}` : typeof v === "function" ? "fn" : typeof v !== "object" ? `#${typeof v === "number" ? "num" : typeof v === "string" ? "str" : typeof v === "boolean" ? "bool" : typeof v === "bigint" ? "big" : "sym"}:${String(v)}` : Array.isArray(v) ? "arr" : ArrayBuffer.isView(v) && !known.has(v) ? "nums" : known.get(v) ?? (["linked", "made", "shown", "worked"].includes(grammar) && Object.hasOwn(v, "$")) ? known.get(v) ?? "obj" : mine(v) ? `proto ${v.constructor.name}` : named(madeBy(Object.getPrototypeOf(v)?.constructor)) ?? "obj");
  // (what `new` makes of a function of the program's is of no class)
  const madeBy = (f) => (typeof f === "function" && !/^class\b|\{ \[native code\] \}$/.test(Function.prototype.toString.call(f)) ? "obj" : f?.name);
  // (what Node makes to show something is of a class that may be called anything there)
  const named = (k) => (PRINTS && !/^(Object|Date|.*Iterator)$/.test(String(k)) ? "obj" : k);
  // (a class's prototype is no instance of the class above it, whose prototype it has. The library's are its own)
  function mine(v) { return Object.hasOwn(v, "constructor") && typeof v.constructor === "function" && v.constructor.prototype === v && /^class\b/.test(Function.prototype.toString.call(v.constructor)); }
  const record = (id, v) => { let s = saw.get(id); if (!s) saw.set(id, (s = new Set())); let k = kind(v); if (k === "Object") k = "obj"; if (/^(?!#|proto ).*Error$/.test(k)) k = "outside"; s.add(k); };
  const body = js.replace(/const (see|known) = [^\n]*\n/g, "").replace("let fuel = 0;", "let fuel = 0; const setTimeout = (f, _ms, ...given) => { waiting.push(() => { try { f(...given); } catch { } }); }, queueMicrotask = (f) => { void Promise.resolve().then(f); };");
  let errors = 0;
  // (what waits runs when the rest has: then everything has been seen)
  const waiting = [];
  Object.assign(place, { waiting, see: record, known: (v, name) => known.set(v, name), console: quiet, TextEncoder, TextDecoder });
  try { vm.runInContext(`"use strict"; (() => {\n${body}\n})();`, place, { timeout: snippets.length > 1 ? 10000 : 300 });
    // (a timer never runs what it was given while anything else runs, and what waits runs between two of them)
    for (let n = 0; waiting.length && n < 5000; n++) vm.runInContext("waiting.shift()()", place, { timeout: 300 });
  } catch (e) { return { refused: `does not run: ${e.message}` }; }
  const out = [];
  let seen = 0;
  // (what comes from outside may be whatever the library makes of nothing of the program's, and what it makes for code from there)
  const library = grammar === "handed" ? /^(arr|obj|fn|nums|proxy|outside|Date|RegExp|Object|String|Number|Boolean|Map|Function|(proto )?\(generator\)|.*Iterator|)$/ : /^(arr|obj|fn|nums|proxy|outside|Date|RegExp|Object|String|Number|Boolean|.*Iterator)$/;
  const lies = (k, c) => c.has(k) || (c.has("outside") && library.test(k)) || (c.has("shared") && /^(proto .*|shared|fn)$/.test(k) && !/^proto [A-Z]\d/.test(k));
  for (const [id, s] of saw) for (const k of s) { seen++; const c = has.get(id); if (c && !(k[0] === "#" ? prim(k, c.prims) : lies(k, c))) out.push({ id, saw: k, has: c ? [...c, ...c.prims.map((v) => v.join(" "))] : undefined }); }
  return { misses: out, seen, sees: has.size, ran: saw.size };
}

/** Is the primitive among what the certificate has? */
function prim(k, vs) {
  const i = k.indexOf(":"), kind = k.slice(1, i), text = k.slice(i + 1), v = ["const", kind, text];
  return vs.some((a) => a[1] === kind && (a[0] === "const" ? a[2] === text : (answers(a) ?? []).every(([b, ...t]) => mayNumber(v, t, b))));
}
function main() {
  const batches = Number(process.argv[3] ?? 5), first = Number(process.argv[4] ?? 1), places = Object.keys(WHERE);
  if (where !== "all" && !WHERE[where]) throw new Error(`no such place: ${where} (${places.join(", ")})`);
  let seen = 0, snips = 0, ran = 0, sees = 0, bad = 0;
  const refused = new Map();
  for (let b = first; b < first + batches; b++) {
    more = b % 2 === 0;
    const r = new Random(b * 7919), m = new Maker(r);
    const to = where === "all" ? places[b % places.length] : where;
    // (a batch that is refused is cut in halves until only what is refused is left out)
    const parts = (ss) => {
      const got = run(ss);
      if (!got.refused) return [{ ss, got }];
      if (ss.length > 1) return [...parts(ss.slice(0, ss.length >> 1)), ...parts(ss.slice(ss.length >> 1))];
      const w = got.refused.replace(/\d+/g, "_").slice(0, 90);
      refused.set(w, (refused.get(w) ?? 0) + 1);
      return [];
    };
    for (const { ss, got } of parts(Array.from({ length: per }, (_, i) => moved(m.snippet(i), i, to)))) {
      seen += got.seen; snips += ss.length; ran += got.ran; sees += got.sees;
      for (const x of got.misses) {
        const s = ss.find((y) => y.ids.has(x.id));
        if (!s || s.told) continue;
        s.told = true; bad++;
        if (bad > Number(process.env.BAD ?? 4)) continue;
        const small = reduce(s);
        console.log(`\nbatch ${b}: see(${x.id}) saw ${x.saw}, the certificate has ${x.has?.join(", ") || "nothing"}\n${small}\n`);
      }
    }
    if (bad > Number(process.env.BAD ?? 4)) break;
  }
  console.log(`${grammar}${where === "function" ? "" : ` (in ${where === "all" ? "every place" : `a ${where}`})`}: ${snips} snippets, ${ran} of ${sees} places ran, ${seen} values, ${bad} snippets with a miss`);
  if (refused.size) console.log([...refused].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => `  ${n} refused: ${k}`).join("\n"));
  rmSync(dir, { recursive: true, force: true });
  process.exitCode = bad ? 1 : 0;
}
function reduce(s) {
  const wrong = (t) => { try { const g = run([{ ...s, text: t }]); return !g.refused && g.misses.length > 0; } catch { return false; } };
  let best = s.text, changed = true;
  const end = Date.now() + Number(process.env.REDUCE ?? 25) * 1000;
  if (!wrong(best)) return best + "\n// (not by itself)";
  while (changed && Date.now() < end) {
    changed = false;
    for (const re of [/class \w+ extends \w+ \{ \} ?/g, /\{[^{}]*\}/g, /[^;{}]+;/g, /\([^()]*\)/g, / (else|finally) \{ \}/g, /: any/g]) for (const m of [...best.matchAll(re)].reverse()) for (const by of re.source.startsWith("\\{") ? ["{ }", ""] : re.source.startsWith("\\(") ? ["()", "(0)"] : [""]) {
      if (Date.now() > end) break;
      const t = best.slice(0, m.index) + by + best.slice(m.index + m[0].length);
      if (t.length < best.length && wrong(t)) { best = t; changed = true; break; }
    }
  }
  return best;
}
main();
