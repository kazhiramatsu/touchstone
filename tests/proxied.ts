// Random programs with proxies that the program makes and keeps to itself (src/proxies.ts), to find one that the checker answers wrongly.
//     node tests/proxied.ts [COUNT] [SEED]
//
// Every step does something with whatever stands in one of a few variables: an object, something with accessors, an instance, a list, or a
// proxy of one of these with some traps. What is looked for is a value under Node that the certificate does not have, and a type that says
// something false at run time while the checker says nothing (tests/lies.ts).
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkSource, load, position } from "../src/check.ts";
import { observe } from "../src/observe.ts";
import { lies, silent } from "./lies.ts";
import { Random } from "./programs.ts";

const HEAD = `class A { a: any = 1; me(): any { return this; } get up(): any { return this.a; } set up(v: any) { this.a = v; } }
class B { b: any = "b"; }
class N { a = 1; get up(): number { return this.a * 2; } me(): N { return this; } }
class M extends N { b = "b"; #own = 1; get own(): number { return this.#own; } }
let s: any = 0, x: any = new A(), y: any = { a: 1 }, z: any = [new B()];
const m = new Map<any, any>(), id = (v: any): any => v;`;

/** One of these, and what is only made if it is the one. */
type Part = string | (() => string);
export function withProxies(r: Random): string {
  const pick = (...all: Part[]): string => { const one = r.pick(all); return typeof one === "string" ? one : one(); };
  const own = (): string => pick("a", "a", "a", "b", "c", "up", "me"), name = (): string => pick("0", own, own, own, own, own), key = (): string => pick(() => `"${name()}"`, () => `"${name()}"`, '"" + "a"', "s", "Symbol.iterator", "1");
  const at = (): string => pick("x", "y", "z", "x", "y", "p0", "p1", "p2"), place = (): string => pick(at, () => `${at()}.${pick("a", "b", "c", "up")}`, () => `${at()}[${key()}]`);
  const value = (depth = 0): string => (depth > 1 ? pick("1", '"s"', at) : pick("1", "2", '"s"', "undefined", "null", at, at, () => object(depth), () => object(depth), () => object(depth), () => `() => ${at()}`));
  const object = (depth = 0): string => pick("new A()", "new B()", () => `({ ${name()}: ${value(depth + 1)}, b: ${value(depth + 1)} })`, () => `({ ${name()}: ${value(depth + 1)}, a: ${value(depth + 1)} })`, () => `[${value(depth + 1)}, ${value(depth + 1)}]`,
    () => `({ get ${name()}() { s = this; return ${value(depth + 1)}; }, set ${name()}(v: any) { s = v; }, me() { return this; } })`, () => `Object.create(${pick("x", "y", "new A()")})`, () => (r.below(3) ? "new A()" : `(function (this: any, v: any): any { s = ${pick("this", "v", '"called"')}; return ${pick("v", "this", at)}; })`));
  /** What a trap does for one name, and for another. */
  const chosen = (): string => {
    const asks = (): string => pick('k === "a"', '"b" === k', 'k !== "a"', "k in t", "!(k in t)", '(k === "a" || k === "b")', '(k in t && k !== "b")', 'typeof k === "string"', "k"), gives = (): string => pick("7", '"given"', "t[k]", "k", "new B()", "undefined");
    return pick(() => `return ${asks()} ? ${gives()} : ${gives()};`, () => `if (${asks()}) return ${gives()}; return ${gives()};`, () => `let q: any = 1; if (${asks()}) q = ${gives()}; else { q = ${gives()}; } return q;`,
      () => `switch (k) { case "a": ${pick("return 7;", "s = 1;", "break;", "")} case "b": ${pick("return t[k];", "break;", "")} ${pick("default: return k;", 'case "toString": return t[k];', "")} } return ${gives()};`,
      () => `if (${asks()}) { ${at()}.${own()} = ${gives()}; } return (${asks()} && ${gives()}) || t[k];`);
  };
  const note = (): string => pick("", "", () => `s = ${pick("k", "t", "r", "this", "1", '"told"')};`, () => `${at()}.${own()} = ${pick("1", '"in a trap"', "new B()")};`);
  const trap = (): string => pick(
    () => `get(t: any, k: any, r: any): any { ${note()} ${chosen()} return undefined; }`,
    () => `get(t: any, k: any, r: any): any { ${note()} return ${pick("t[k]", "t[k]", "Reflect.get(t, k, r)", "Reflect.get(t, k)", "k", "r", "t", "undefined", '"given"', "new B()", "() => k", "typeof t[k] === \"function\" ? t[k].bind(t) : t[k]", '(k === "a" ? 7 : t[k])')}; }`,
    () => `set(t: any, k: any, v: any, r: any): any { ${note()} ${pick("t[k] = v;", "t[k] = v;", "t[k] = 1;", "Reflect.set(t, k, v, r);", "Reflect.set(t, k, v);", "t.a = v;", "s = v;", "")} return true; }`,
    () => `has(t: any, k: any, r: any): any { ${note()} return ${pick("k in t", "true", "0", "Reflect.has(t, k)")}; }`,
    () => `deleteProperty(t: any, k: any, r: any): any { ${note()} ${pick("delete t[k];", "t[k] = 0;", "")} return true; }`,
    () => `defineProperty(t: any, k: any, r: any): any { ${note()} t[k] = ${pick("r.value", "r.value", "1", "r")}; return true; }`,
    () => `getPrototypeOf(t: any, k: any, r: any): any { ${note()} return ${pick("A.prototype", "B.prototype", "null", "Object.getPrototypeOf(t)")}; }`,
    () => `getOwnPropertyDescriptor(t: any, k: any, r: any): any { ${note()} return Reflect.getOwnPropertyDescriptor(t, k); }`,
    () => `apply(t: any, k: any, r: any): any { ${note()} return ${pick("t(...r)", "Reflect.apply(t, k, r)", "r", "k", '"applied"')}; }`,
    () => `ownKeys(t: any, k: any, r: any): any { ${note()} return Reflect.ownKeys(t); }`);
  // (a handler has each trap once)
  const handler = (): string => { const all = new Map(Array.from({ length: r.below(4) }, () => { const t = trap(); return [t.slice(0, t.indexOf("(")), t]; })); return `{ ${[...all.values()].join(", ")} } as any`; };
  const proxy = (): string => `new Proxy(${pick("x", "y", "z", object, object, object)} as any, ${handler()})`;
  const step = (depth = 0): string => pick(
    () => `s = ${place()};`, () => `s = ${place()};`, () => `${place()} = ${value()};`, () => `${place()} = ${value()};`, () => `${pick("x", "y", "z")} = ${pick(value, place, proxy)};`, () => `s = ${at()}.me();`, () => `s = ${at()}[${key()}]?.(${value()});`,
    () => `s = ${key()} in ${at()};`, () => `s = ${at()} instanceof ${pick("A", "B")};`, () => `delete ${at()}.${own()};`, () => `delete ${at()}[${key()}];`, () => `${at()}.${pick("a", "b", "c")} ${pick("+=", "??=", "||=", "&&=", "|=")} ${value()};`, () => `${at()}.a++;`,
    () => `{ const { a: q, ${pick("b: w = 1", "c: { b: w } = y", "me: w")} } = ${at()}; s = [q, w]; }`, () => `m.set(${value()}, ${at()}); s = m.get(${pick("x", '"s"', "1", at)});`, () => `s = id(${at()}).${name() === "0" ? "a" : "b"};`, () => `for (const q of [${at()}, ${at()}]) { s = q.a; }`,
    () => `if (typeof ${place()} === "number") { ${step(depth + 1)} }`, () => { const e = pick("s", () => `${at()}.a`); return `if (typeof ${e} === "number") { ${depth > 1 ? "" : step(depth + 1)} const n: number = ${e}; s = n; }`; },
    () => { const e = pick("x", "y", () => `${at()}.b`); return `if (${e} instanceof ${pick("A", "B")}) { ${depth > 1 ? "" : step(depth + 1)} const o: ${pick("A", "B")} = ${e}; s = o; }`; },
    () => { const of = at(), e = `${of}.${pick("a", "b", "b", "b")}`; return `if (${pick(`typeof ${e} === "function"`, `typeof ${e} !== "object"`, `Array.isArray(${e})`, `!Array.isArray(${e})`, `${e} instanceof ${pick("A", "B")}`, `!(${e} instanceof ${pick("A", "B")})`)}) { ${depth > 1 ? "" : step(depth + 1)} s = ${of}; const n: number = ${pick(of, e)}; s = n; }`; }, () => { const e = `${at()}.${pick("a", "b")}`; return `if (${e} !== undefined) { ${depth > 1 ? "" : step(depth + 1)} s = ${e}; }`; },
    () => `s = \`\${${at()}}\`;`, () => `s = ${at()} + 1;`, () => `s = [${at()}, ${at()}].map((q: any) => ${pick("q", "q.a", "typeof q")});`, () => `s = typeof ${at()} === "object" && Array.isArray(${at()});`, () => `s = ${at()} === ${at()};`, () => (r.below(3) ? "s = x.a;" : pick(() => `s = ${at()}(${value()});`, () => `s = [1].map(${at()});`, () => `s = \`\${{ toString: ${at()} } as any}\`;`, () => `s = { get [${key()}]() { return ${at()}; } };`, () => `s = new ${at()}();`)),
    () => `{ const o: ${pick("N", "N", "M")} = ${pick("p3", "p3", at)}; s = ${pick("o.a", "o.up", "o.me().a", "(o as any).own")}; }`, () => pick("s = p3.up + p3.a;", "p3.a = 5;", "p3.a++;", "delete (p3 as any).a;", "(p3 as any).a = s;", "for (const o of [p3, new N()]) s = o.me().up;", "s = p3 instanceof M ? p3.b : p3.me;"),
    () => `s = by(${at()}, ${key()});`, () => `{ const n: number = by(${at()}, "a"); s = n; }`, () => `s = Reflect.get(${at()}, ${key()}, ${at()});`, () => `Reflect.set(${at()}, ${key()}, ${value()}${pick("", () => `, ${at()}`)});`, () => `s = Object.getPrototypeOf(${at()});`, () => `s = Object.hasOwn(${at()}, ${key()});`, () => `s = { ...${pick("y", "y", at)} };`,
    () => pick(() => `s = Object.keys(${at()});`, () => `s = JSON.stringify(${at()});`, () => `s = Object.assign(${at()}, ${at()});`, () => `Object.defineProperty(${at()}, ${key()}, { value: ${value()}, configurable: true, writable: true });`, () => `s = [...${at()}];`, () => `${at()}.push(${value()});`, () => `s = ${at()}.concat(${at()});`));
  const tried = (text: string): string => `try { ${text} } catch { }`;
  const made = [0, 1, 2].map((i) => `const p${i}: any = ${i === 2 && r.below(3) === 0 ? `new Proxy(${pick("p0", "p1")}, ${handler()})` : r.below(3) ? proxy() : object()};`);
  const typed = `const p3: N = new Proxy(new ${pick("N", "M")}(), ${pick("{}", handler, handler)});`;
  return [HEAD, typed, ...made.map((text, i) => text.replace(/\bp(\d)\b(?!: any = )/g, (all, k: string) => (Number(k) < i ? all : "x"))), `function by(t: any, k: any): any { ${chosen()} }`, "console.log(s, p0, x);", ...Array.from({ length: 4 + r.below(8) }, () => tried(step())),
    `const later = async (): Promise<void> => { ${tried(`s = await ${at()};`)} ${tried(step())} };`, r.below(3) ? "" : "void later();", "export {};"].join("\n");
}

const dir = mkdtempSync(join(tmpdir(), "touchstone-proxied-"));
function judge(text: string): { kind: string; detail: string } {
  const file = join(dir, "program.ts");
  writeFileSync(file, text);
  try {
    const { program, source } = load(file);
    if ((source as unknown as { parseDiagnostics: unknown[] }).parseDiagnostics.length) return { kind: "does not parse", detail: "" };
    const q = checkSource(program, source), of = q.lowered.follows ? "followed" : "not followed";
    if (q.fault) return { kind: "FAULT", detail: q.fault };
    if (q.status === "cannot tell") return { kind: `${of}, cannot tell`, detail: q.gaps.map((g) => g.why).join("; ") };
    const o = observe(q, 10_000);
    if (o.failed) return { kind: "did not run", detail: o.failed };
    if (o.misses.length) return { kind: "WRONG", detail: o.misses.map((m) => `${m.at} ${m.where} was ${m.seen}`).join("; ") };
    if (o.changed) return { kind: "CHANGED", detail: "with its values recorded it prints something else" };
    const quiet = silent(q, lies(program, source).lies, program).filter((l) => !l.others);
    return quiet.length ? { kind: "SILENT", detail: quiet.map((l) => `${position(l.node)} ${l.kind} \`${l.text}\` was ${l.seen}`).join("; ") } : { kind: of, detail: "" };
  } catch (e) { return { kind: "STOPPED", detail: (e as Error).stack?.split("\n").slice(0, 3).join(" ") ?? "" }; }
}
/** Without what the wrong answer does not need: lines, then statements and what stands in brackets. */
function reduced(text: string, kind: string): string {
  let best = text;
  const parts = (t: string): string[] => [...t.split("\n").map((l) => `${l}\n`), ...[/try \{[^\n]*\} catch \{ \}/g, /[^;{}\n]+;/g, /\w+\((?:t|t: any)[^\n]*?\} ?,?/g, /\{[^{}\n]*\}/g].flatMap((re) => [...t.matchAll(re)].map((q) => q[0]))];
  for (let again = true; again;) { again = false; for (const part of parts(best)) for (const by of part.startsWith("{") ? ["{ }"] : [""]) { const less = best.replace(part, () => by); if (less.length < best.length && judge(less).kind === kind) { best = less; again = true; } } }
  return best;
}

if (process.argv[1]?.endsWith("/proxied.ts")) {
  const count = Number(process.argv[2] ?? 100), seed = Number(process.argv[3] ?? 1), kinds = new Map<string, number>();
  let wrong = 0;
  for (let i = 0; i < count; i++) {
    const text = withProxies(new Random(seed * 100_003 + i)), { kind, detail } = judge(text);
    kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
    if (!/^[A-Z]+$/.test(kind) && kind !== "does not parse") continue;
    if (++wrong > 3) continue;
    console.log(`-- ${kind} (${seed}, ${i}): ${detail.slice(0, 600)}\n${reduced(text, kind)}\n`);
  }
  console.log([...kinds].sort(([, a], [, b]) => b - a).map(([k, n]) => `${n} ${k}`).join(", "));
  rmSync(dir, { recursive: true, force: true });
  // (where hardly one is followed this asks nothing of what follows them)
  if (wrong || (count >= 100 && (kinds.get("followed") ?? 0) * 5 < count)) process.exitCode = 1;
}
