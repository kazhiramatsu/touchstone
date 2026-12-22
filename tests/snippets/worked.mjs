// Members whose names are worked out, in literals and in classes, by descriptors and by stores; what the library's symbols say of
// an object where it becomes a primitive or a text and where `instanceof` asks; and `arguments`.
export const HEAD = `let fuel = 0;
const tick = (): void => { if (--fuel < 0) throw new Error("fuel"); };
const see = (_id: number, _v: any): any => { };
const known = (_v: any, _name: any): void => { };
const N: any[] = ["p", "m", "g", "0", "toString", "valueOf", "length"], W = (k: number): any => N[k];
const S1: any = Symbol("s1"), S2: any = Symbol("s2"), TP: any = Symbol.toPrimitive, TS: any = Symbol.toStringTag, HI: any = Symbol.hasInstance;
`;
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  alloc() { return `new K${this.i}_${this.ks++}()`; }
  snippet(i) {
    const r = this.r; this.i = i; this.ids = new Set(); this.ks = 0; this.vs = []; this.cs = []; this.fs = []; this.names = [];
    const out = [], tops = [];
    for (let k = 0, n = 1 + r.below(3); k < n; k++) { const q = `k${i}_${k}`; tops.push(`const ${q}: any = ${r.pick(["W(0)", "W(1)", "W(1)", "W(2)", "W(2)", "W(3)", "W(4)", "W(5)", "S1", "S2", "TP", "TS", "HI"])};`); this.names.push(q); }
    for (let k = 0, n = r.below(3); k < n; k++) tops.push(this.classText(`C${i}_${k}`));
    for (let k = 0, n = 1 + r.below(2); k < n; k++) { const f = `f${i}_${k}`; tops.push(this.functionText(f)); this.fs.push(f); }
    for (let k = 0, n = 2 + r.below(2); k < n; k++) { const v = `v${k}`; out.push(`let ${v}: any = ${this.thing(1)};`); this.vs.push(v); }
    for (let k = 0, n = 5 + r.below(7); k < n; k++) out.push(this.statement(1));
    const text = `class P${i} { constructor() { known(this, new.target.name); } [k: string]: any; } ${Array.from({ length: this.ks }, (_, k) => `class K${i}_${k} extends P${i} { }`).join(" ")}\n${tops.join("\n")}\nfunction s${i}(n: number): any { ${out.join("\n")} }`;
    return { text, call: `s${i}(0); fuel = 60; s${i}(1)`, ids: this.ids };
  }
  v() { return this.r.pick(this.vs); }
  /** An expression for a name, and the name of a member. */
  key() { const r = this.r; return r.pick([() => r.pick(this.names), () => r.pick(this.names), () => r.pick(this.names), () => `"${r.pick(["p", "m", "g"])}"`, () => "Symbol.toPrimitive", () => "Symbol.toStringTag", () => "W(n)"])(); }
  name() { const r = this.r; return r.pick([() => r.pick(["p", "m", "g"]), () => `[${r.pick(this.names)}]`, () => `[${r.pick(this.names)}]`, () => `[${r.pick(this.names)}]`, () => r.pick(["[Symbol.toPrimitive]", "[Symbol.toStringTag]", "toString", "valueOf"])])(); }
  /** What a member gives, or holds. */
  given() {
    const r = this.r;
    return r.pick([() => this.alloc(), () => this.alloc(), () => this.alloc(), () => "1", () => '"t"', () => "undefined", () => `(x: any): any => ${this.see("x")}`, () => `function (this: any, x: any): any { tick(); ${this.see("this")}; ${this.see("x")}; return ${r.pick([this.alloc(), '"u"'])}; }`])();
  }
  /** The members of a class (\`kept\`) or of an object. */
  members(n, kept) {
    const r = this.r, at = new Map();
    for (let k = 0; k < n; k++) {
      const name = this.name(), what = r.below(kept ? 6 : 8), pre = kept === "static" ? "static " : "";
      const body = (more = "") => `{ tick(); ${this.see("this")}; ${more}${r.chance(0.08) ? "throw 1;" : `return ${r.pick([this.given(), "this"])};`} }`;
      const m = what < 3 ? `${pre}${name}(x?: any): any ${body(`${this.see("x")}; `)}` : what < 5 ? `${pre}get ${name}(): any ${body()}`
        : what < 6 ? `${pre}set ${name}(x: any) { tick(); ${this.see("this")}; ${this.see("x")}; this.kept = x; }` : `${name}: ${this.given()}`;
      // (two that are written with the same name are an error in a class)
      at.set(name.startsWith("[k") ? `${name}${k}` : name, m);
    }
    return [...at.values()];
  }
  classText(c) {
    const r = this.r, up = r.pick([`P${this.i}`, `P${this.i}`, ...this.cs]);
    const own = this.members(r.below(4), "own").concat(r.chance(0.4) ? this.members(1, "static") : [], r.chance(0.2) ? [`static [Symbol.hasInstance](x: any): any { tick(); ${this.see("this")}; ${this.see("x")}; return ${r.pick(["true", "false", this.alloc()])}; }`] : [], r.chance(0.3) ? [`[${r.pick(this.names)}]: any = ${this.alloc()};`] : []);
    this.cs.push(c);
    return `class ${c} extends ${up} { ${own.join(" ")} }`;
  }
  /** A function that asks its \`arguments\`. */
  functionText(f) {
    const r = this.r, out = ["tick();"], arrow = (s) => (r.chance(0.25) ? `((): any => ${s})()` : s);
    for (let k = 0, n = 1 + r.below(3); k < n; k++) out.push(r.pick([
      () => `${arrow(this.see(r.pick(["arguments[0]", "arguments[1]", "arguments[2]", "(arguments as any).p", "arguments[W(3)]"])))};`, () => `${arrow(this.see(r.pick(["arguments[0]", "arguments[1]", "arguments[n]"])))};`,
      () => `arguments[${r.pick(["0", "1", "W(3)"])}] = ${this.alloc()}; ${this.see("x")};`, () => `(arguments as any).p = ${this.alloc()};`, () => `x = ${this.alloc()}; ${this.see("arguments[0]")};`,
      () => `for (const a of arguments as any) { tick(); ${this.see("a")}; }`, () => `${this.see(r.pick(["[...arguments as any][n]", "Array.from(arguments)[0]", "Array.prototype.slice.call(arguments)[0]", "Array.prototype.slice.call(arguments, 1)[0]", "Object.values(arguments)[n]", "(({ ...a }: any): any => a[0])(arguments)"]))};`,
      () => `${this.see("(arguments as any).callee")};`, () => (this.fs.length ? `${this.see(`${r.pick(this.fs)}.apply(this, arguments as any)`)};` : ""), () => `for (const a in arguments) { tick(); ${this.see("(arguments as any)[a]")}; }`,
    ])());
    out.push(`return ${r.pick(["arguments", "arguments[0]", "arguments[1]", "x", "this", this.alloc()])};`);
    return `function ${f}(this: any, x?: any, ${r.chance(0.3) ? "...n: any[]" : "n: any = 0"}): any { ${out.join(" ")} }`;
  }
  /** An object. */
  thing(d) {
    const r = this.r;
    return r.pick([
      () => `{ $: 0, ${this.members(1 + r.below(3)).join(", ")} }`, () => `{ $: 0, ${this.members(1 + r.below(3)).join(", ")} }`, () => (this.cs.length ? `new ${r.pick(this.cs)}()` : this.alloc()), () => (this.cs.length ? `new ${r.pick(this.cs)}()` : this.alloc()),
      () => (this.cs.length && r.chance(0.4) ? r.pick(this.cs) : `{ $: 0, ${this.members(2).join(", ")} }`), () => (d > 0 ? `{ $: 0, __proto__: ${this.thing(d - 1)}, ${this.members(1).join("")} }` : this.alloc()), () => (d > 0 ? `Object.defineProperty(Object.create(${this.thing(d - 1)}), "$", { value: 0 })` : this.alloc()),
    ])();
  }
  /** What is found there, by one of the ways to ask. */
  look(v) {
    const r = this.r, k = this.key(), x = () => (r.chance(0.6) ? this.alloc() : "");
    return r.pick([
      () => `${v}.${r.pick(["p", "m", "g", "kept"])}`, () => `${v}.${r.pick(["p", "m", "g", "kept"])}`, () => `${v}[${k}]`, () => `${v}[${k}]`, () => `${v}[${k}]`, () => `${v}.${r.pick(["p", "m", "g"])}(${x()})`, () => `${v}[${k}](${x()})`, () => `${v}[${k}]?.(${x()})`, () => `${v}.toString()`, () => `${v}.valueOf()`,
      () => `({ ...${v} } as any)${r.pick([".p", ".g", `[${k}]`])}`, () => `Object.values(${v})[n]`, () => `(({ [${k}]: a, ...b }: any): any => ${r.pick(["a", "b.p", `b[${this.key()}]`])})(${v})`, () => `Object.assign({ $: 0 } as any, ${v})[${k}]`, () => `Object.entries(${v})[n]?.[1]`,
      () => `Object.getOwnPropertyDescriptor(${v}, ${k})?.${r.pick(["value", "get", "set"])}`, () => (this.fs.length ? `${r.pick(this.fs)}.call(${v}, ${this.alloc()}, ${this.alloc()})` : v), () => (this.fs.length ? `(${r.pick(this.fs)} as any)(${this.alloc()}, ${this.alloc()}, ${this.alloc()})` : v),
    ])();
  }
  /** It becomes a primitive, or a text. */
  asked(v) {
    const r = this.r;
    return r.pick([() => `\`\${${v}}\``, () => `String(${v})`, () => `${v} + ""`, () => `+${v}`, () => `${v} < 1`, () => `${v} == 1`, () => `1 + ${v}`, () => `({ } as any)[${v}]`, () => `new Date(${v})`, () => `Object.prototype.toString.call(${v})`, () => `[${v}].join()`, () => `JSON.stringify(${v})`, () => `Number(${v})`, () => `${v} in { }`])();
  }
  /** It is given something. */
  change(v) {
    const r = this.r, k = this.key();
    return r.pick([
      () => `${v}[${k}] = ${this.given()};`, () => `${v}[${k}] = ${this.given()};`, () => `${v}.${r.pick(["p", "m", "g"])} = ${this.given()};`, () => `delete ${v}[${k}];`, () => `Object.assign(${v}, ${this.v()});`,
      () => `Object.defineProperty(${v}, ${k}, { get(this: any): any { tick(); ${this.see("this")}; return ${this.given()}; }, configurable: true${r.chance(0.5) ? ", enumerable: true" : ""} });`,
      () => `Object.defineProperty(${v}, ${k}, { ${r.pick(["set(this: any, x: any) { tick(); " + this.see("x") + "; this.kept = x; }", `value: ${this.given()}, writable: true`])}, configurable: true, enumerable: true });`,
      () => (this.cs.length ? `Object.defineProperty(${r.pick(this.cs)}.prototype, ${k}, { get(this: any): any { tick(); ${this.see("this")}; return ${this.alloc()}; }, configurable: true });` : ""), () => (this.cs.length ? `(${r.pick(this.cs)}.prototype as any)[${k}] = ${this.given()};` : ""),
      () => `Object.defineProperties(${v}, { [${k}]: { get(this: any): any { tick(); return ${this.alloc()}; }, configurable: true } });`,
    ])();
  }
  statement(d) {
    const r = this.r, v = this.v(), safe = (s) => `try { ${s} } catch { }`;
    return r.pick([
      () => safe(`${this.see(this.look(v))};`), () => safe(`${this.see(this.look(v))};`), () => safe(`${this.see(this.look(v))};`), () => safe(`${this.see(this.look(v))};`), () => safe(`${this.asked(v)};`), () => safe(`${this.asked(v)};`), () => safe(this.change(v)), () => safe(this.change(v)), () => safe(this.change(v)),
      () => safe(`${v} = ${r.pick([() => this.thing(1), () => `${this.v()}.${r.pick(["p", "m", "g", "kept", "p(1)", "m(1)"])} ?? ${this.alloc()}`])()};`), () => safe(`for (const k in ${v}) { tick(); ${this.see(`${v}[k]`)}; }`),
      () => (d > 0 ? safe(`if (${r.pick([() => `${v} instanceof ${this.cs.length ? r.pick(this.cs) : `P${this.i}`}`, () => `${this.key()} in ${v}`, () => `${v}[${this.key()}] === undefined`, () => `typeof ${v}[${this.key()}] === "function"`])()}) { ${this.see(v)}; ${this.statement(d - 1)} } else { ${this.see(v)}; ${this.statement(d - 1)} }`) : safe(`${this.see(v)};`)),
      () => safe(`${this.see(`Object.getPrototypeOf(${v})`)};`), () => safe(`${v}[Symbol.hasInstance] = (x: any): any => { tick(); ${this.see("x")}; return x; }; ${this.see(`${this.v()} instanceof ${v}`)};`),
    ])();
  }
}
