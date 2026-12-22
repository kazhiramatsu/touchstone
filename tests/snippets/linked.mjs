// Prototypes that change: what an object is made with, or is given later, what a class's own is given or loses, and what is
// found there then: values, methods, accessors, `super`, `new.target`, and what tests say of it. (The library's among them.)
export const HEAD = `let fuel = 0;
const tick = (): void => { if (--fuel < 0) throw new Error("fuel"); };
const see = (_id: number, _v: any): any => { };
const known = (_v: any, _name: any): void => { };
known(Error.prototype, "proto Error"); known(TypeError.prototype, "proto TypeError"); known(Map.prototype, "proto Map");
`;
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  alloc() { return `new K${this.i}_${this.ks++}()`; }
  snippet(i) {
    const r = this.r; this.i = i; this.ids = new Set(); this.ks = 0; this.n = 0; this.vs = []; this.tops = []; this.cs = [];
    // (what is stored to \`__proto__\` has a rule only where nothing is without a prototype)
    this.nulls = r.chance(0.2);
    const error = r.chance(0.15);
    const out = [];
    for (let k = 0, n = r.below(4); k < n; k++) this.tops.push(this.classText(`C${i}_${k}`, r.chance(0.6) ? r.pick([undefined, ...this.cs]) : undefined));
    for (let k = 0, n = 2 + r.below(3); k < n; k++) { const v = `v${k}`; out.push(`let ${v}: any = ${this.object(1)};`); this.vs.push(v); }
    for (let k = 0, n = 3 + r.below(6); k < n; k++) out.push(this.statement(2));
    out.push(...this.vs.filter(() => r.chance(0.5)).map((v) => `try { ${this.see(this.look(v))}; } catch { }`));
    // (whatever has none of its own has the prototype of a class that is this snippet's alone: what is given to it all would find)
    const text = `class P${i} ${error ? "extends Error { constructor() { super();" : "{ constructor() {"} known(this, new.target.name); } } ${Array.from({ length: this.ks }, (_, k) => `class K${i}_${k} extends P${i} { }`).join(" ")}\n${this.tops.join("\n")}\n${this.cs.map((c) => `known(${c}.prototype, "proto ${c}");`).join(" ")}\nfunction s${i}(n: number): any { tick(); ${out.join(" ")} }`;
    return { text, call: `s${i}(0); fuel = 60; s${i}(1)`, ids: this.ids };
  }
  v() { return this.r.pick(this.vs); }
  data() { return this.r.pick(["p", "p", "q", "o"]); }
  /** What a function gives back that has a \`this\`, and a home if it is a method. */
  body(home) {
    const r = this.r, up = [`super.${this.data()}`, "super.m?.()", "super.g", "super.toString", "super.valueOf()", `((): any => super.${this.data()})()`];
    const back = r.pick(["this", `this.${this.data()}`, "this.g", this.alloc(), ...(home ? up : [])]);
    return `{ tick(); ${r.chance(0.7) ? `${this.see("this")}; ` : ""}${r.chance(0.15) ? `${this.see("new.target")}; ` : ""}${r.chance(0.2) ? `this.${this.data()} = ${this.alloc()}; ` : ""}${home && r.chance(0.3) ? `${this.see(r.pick(up))}; ` : ""}return ${back}; }`;
  }
  /** The members that a literal and a class both can have. */
  members() {
    const r = this.r, out = [];
    if (r.chance(0.4)) out.push(`m(): any ${this.body(true)}`);
    if (r.chance(0.3)) out.push(`get g(): any ${this.body(true)}`);
    if (r.chance(0.25)) out.push(`set s(x: any) { tick(); ${r.pick(["this.p = x;", "this.o = this;", `this.q = super.${this.data()} ?? x;`])} }`);
    if (r.chance(0.2)) out.push(`get p(): any { return ${this.alloc()}; }`, "set p(x: any) { this.q = x; }");
    if (r.chance(0.1)) out.push(`*[Symbol.iterator](): any { yield ${r.pick(["this", this.alloc()])}; }`);
    if (r.chance(0.08)) out.push(`toString(): string { this.q = ${this.alloc()}; return "p"; }`);
    return out;
  }
  classText(c, up) {
    const r = this.r, parts = this.members();
    if (r.chance(0.3)) parts.push(`${parts.some((x) => x.startsWith("get p")) ? r.pick(["q", "o"]) : this.data()}: any = ${this.alloc()};`);
    if (r.chance(0.3)) parts.push(`constructor() { super(); ${r.pick([`this.o = new.target;`, `Object.setPrototypeOf(this, new.target.prototype);`, `Object.setPrototypeOf(this, ${this.alloc()});`, `if (new.target === ${c}) this.o = this;`, `this.q = (new.target as any).k;`])} }`);
    if (r.chance(0.2)) parts.push(`static k: any = ${this.alloc()};`);
    this.cs.push(c);
    return `class ${c} extends ${up ?? `P${this.i}`} { ${parts.join(" ")} [k: string]: any; }`;
  }
  /** An object that is made where it stands. (An own \`$\` says of one that is no instance what it is.) */
  object(d) {
    const r = this.r;
    return r.pick([
      () => this.alloc(), () => this.alloc(), () => this.literal(d), () => this.literal(d), () => this.literal(d),
      () => (this.cs.length ? `new ${r.pick(this.cs)}()` : this.alloc()), () => (this.cs.length ? `Reflect.construct(${r.pick(this.cs)}, [])` : this.alloc()),
      () => `Object.defineProperty(Object.create(${this.above(d - 1)}), "$", { value: 0 })`,
      () => `Object.create(${this.above(d - 1)}, { $: { value: 0, writable: true }, ${this.data()}: { value: ${this.value(d - 1)}, writable: true, enumerable: true, configurable: true } })`,
      ...(this.nulls ? [() => `Object.create(null, { $: { value: 0 }, p: { value: ${this.alloc()}, writable: true, configurable: true } })`] : []),
    ])();
  }
  literal(d) {
    const r = this.r, parts = [];
    if (r.chance(0.5)) parts.push(`${this.data()}: ${this.value(d - 1)}`);
    if (r.chance(0.3)) parts.push(`t: "${r.pick(["a", "b"])}"`);
    if (r.chance(0.5)) parts.push(`${r.pick(["__proto__", "__proto__", '"__proto__"'])}: ${this.nulls && r.chance(0.2) ? "null" : this.above(d - 1)}`);
    if (d > 0 && this.vs.length && r.chance(0.15)) parts.push(`...${this.v()}`);
    // (TypeScript allows no name twice, but for the two halves of an accessor)
    const members = this.members();
    return `{ ${["$: 0", ...parts.filter((x) => !(x.startsWith("p:") && members.some((m) => m.startsWith("get p")))), ...members].join(", ")} }`;
  }
  /** What becomes a prototype. */
  above(d) { const r = this.r; return r.pick([() => (d > 0 ? this.object(d) : this.alloc()), () => (d > 0 ? this.object(d) : this.literal(0)), () => (this.vs.length ? this.v() : this.alloc()), () => (r.chance(0.2) ? r.pick(["Error", "TypeError", "Map"]) + ".prototype" : this.cs.length ? `${r.pick(this.cs)}.prototype` : this.alloc())])(); }
  value(d) { const r = this.r; return r.pick([() => this.alloc(), () => this.alloc(), () => (this.vs.length ? this.v() : this.alloc()), () => (d > 0 ? this.object(d) : this.alloc())])(); }
  /** What is found in it, by one of the ways to ask. */
  look(v) {
    const r = this.r, k = this.data();
    return r.pick([
      () => `${v}.${k}`, () => `${v}.${k}`, () => `${v}?.${k}`, () => `${v}["${k}"]`, () => `${v}.g`, () => `${v}.m()`, () => `${v}.m?.()`, () => `${v}.${k}?.${this.data()}`, () => `${v}.${k}?.g`,
      () => `${v}[["${k}", "g", "t"][n]]`, () => `${v}[["m", "m"][n]]?.()`, () => `Reflect.get(${v}, "${k}")`, () => `Object.getPrototypeOf(${v})`, () => `${v}.__proto__`, () => `${v}["__proto__"]`, () => `${v}.constructor`, () => (this.cs.length ? `new (${r.pick(this.cs)}.prototype.constructor as any)()` : `${v}.p`),
      () => `({ ...${v} } as any).${k}`, () => `Object.values(${v})[0]`, () => `Object.entries(${v})[n]?.[1]`, () => `[...(${v}[Symbol.iterator] ? ${v} : [])][0]`, () => `(({ ${k}: x }: any): any => x)(${v})`, () => `(({ ${k}: _x, ...rest }: any): any => rest.${this.data()})(${v})`,
      () => `Object.assign({ $: 0 } as any, ${v}).${k}`, () => `(\`\${${v}}\`, ${v}.q)`, () => `${v}.hasOwnProperty`, () => `${v}`, () => `Object.getOwnPropertyDescriptor(${v}, "${k}")?.value`, () => `[${v}].map((x: any) => x.${k})[0]`,
    ])();
  }
  test(v) {
    const r = this.r, p = `P${this.i}`, c = () => (this.cs.length ? r.pick(this.cs) : p);
    return r.pick([() => `${v} instanceof ${c()}`, () => `${v} instanceof ${p}`, () => `!(${v} instanceof ${c()})`, () => `"${r.pick(["p", "m", "g", "zz", "constructor"])}" in ${v}`, () => `!("${this.data()}" in ${v})`, () => `${v}.${this.data()} === undefined`, () => `!${v}.${this.data()}`, () => `${v}.t === "${r.pick(["a", "b"])}"`, () => `${v}.t !== "a"`,
      () => `${v}.hasOwnProperty("${this.data()}")`, () => `${v}.constructor === ${c()}`, () => `Object.getPrototypeOf(${v}) === ${this.vs.length ? this.v() : v}`, () => `${v}.${this.data()} instanceof ${c()}`, () => `(${this.test(v)} && ${this.test(v)})`, () => `(${this.test(v)} || ${this.test(v)})`])();
  }
  /** Something is made the prototype of it, or of what is above it. */
  link(v) {
    const r = this.r, fresh = () => r.pick([() => this.alloc(), () => this.literal(0), () => (this.cs.length ? `${r.pick(this.cs)}.prototype` : this.alloc())])();
    return r.pick([
      () => `Object.setPrototypeOf(${v}, ${this.above(1)});`, () => `Object.setPrototypeOf(${v}, ${this.above(1)});`, () => `Reflect.setPrototypeOf(${v}, ${this.above(1)});`, () => `${v} = Object.setPrototypeOf(${v}, ${this.above(0)});`,
      () => (this.cs.length ? `Object.setPrototypeOf(${r.pick(this.cs)}.prototype, ${this.above(1)});` : `Object.setPrototypeOf(${v}, ${this.above(0)});`),
      () => `Object.setPrototypeOf(${v}, Object.getPrototypeOf(${this.cs.length && r.chance(0.7) ? `new ${r.pick(this.cs)}()` : this.alloc()}));`,
      ...(this.nulls ? [() => `Object.setPrototypeOf(${v}, null);`] : [() => { const o = `o${this.n++}`; return `const ${o}: any = ${r.pick([this.alloc(), `{ $: 0, ${this.data()}: ${this.alloc()} }`])}; ${o}${r.pick([".__proto__", '["__proto__"]'])} = ${fresh()}; ${v} = ${o};`; }]),
    ])();
  }
  /** A class's own prototype is given something, under a name that is written or one that is worked out, or it loses something. */
  own() {
    const r = this.r, p = `(${r.pick(this.cs)}.prototype as any)`, k = r.pick(["m", "m", "g", "p", "q", "s", "constructor", "toString", "none"]), some = `[["${k}", "${r.pick(["m", "q"])}"][n]!]`;
    return r.pick([
      () => `delete ${p}.${k};`, () => `delete ${p}.${k};`, () => `delete ${p}${some};`, () => `Reflect.deleteProperty(${p}, "${k}");`, () => `Reflect.deleteProperty(${p}, ${some.slice(1, -1)});`,
      () => `${p}.m = function (this: any): any ${this.body(false)};`, () => `${p}.${this.data()} = ${this.value(1)};`,
      // (what the class declares there is taken over, or is counted from then on)
      () => `Object.defineProperty(${p}, "${r.pick(["p", "p", "g", "s", "m"])}", { ${r.pick([`value: ${r.pick(["undefined", this.value(1)])}, writable: true`, `value: ${r.pick(["undefined", this.value(1)])}, writable: true`, "enumerable: true", `get(this: any): any ${this.body(false)}`])}, configurable: true });`,
      () => `${p}${some} = ${this.value(1)};`, () => `${p}${some} = function (this: any): any ${this.body(false)};`, () => `Object.defineProperty(${p}, ${some.slice(1, -1)}, { value: ${this.value(1)}, writable: true, configurable: true });`,
    ])();
  }
  statement(d) {
    const r = this.r, v = this.v(), safe = (s) => `try { ${s} } catch { }`;
    if (d <= 0) return safe(`${this.see(this.look(v))};`);
    return r.pick([
      () => safe(`${this.see(this.look(v))};`), () => safe(`${this.see(this.look(v))}; ${this.see(this.look(v))};`), () => safe(this.link(v)), () => safe(this.link(v)), () => safe(this.link(v)), () => safe(this.link(v)),
      ...(this.cs.length ? [() => safe(this.own()), () => safe(this.own()), () => safe(this.own())] : []),
      () => safe(`${v}.${r.pick([this.data(), this.data(), "s", "t"])} = ${r.chance(0.8) ? this.value(1) : '"a"'};`), () => safe(`${v}[["${this.data()}", "s"][n]] = ${this.value(1)};`), () => safe(`delete ${v}.${this.data()};`),
      () => safe(`${v}.m = ${r.pick([`function (this: any): any ${this.body(false)}`, `${this.v()}.m`, `(): any => ${this.value(0)}`])};`), () => safe(`Object.defineProperty(${v}, "${r.pick(["p", "g"])}", { ${r.pick([`value: ${this.value(1)}, writable: true`, `get(): any ${this.body(false)}`])}, configurable: true });`),
      () => safe(`${v} = ${this.look(this.v())} ?? ${this.alloc()};`), () => safe(`Object.assign(${v}, ${this.v()});`),
      () => safe(`if (${this.test(v)}) { ${this.see(v)}; ${this.statement(d - 1)} } else { ${this.see(v)}; ${this.statement(d - 1)} }`),
      // (what a test has said of a property, or of the thing, before the prototype changes)
      () => { const k = this.data(); return safe(`if (${r.pick([`!${v}.${k}`, `${v}.${k} === undefined`, `!("${k}" in ${v})`, `${v}.${k} instanceof P${this.i}`, `${v} instanceof P${this.i}`, `${v}.t === "a"`])}) { ${r.pick([this.link(v), this.link(this.v()), `${this.v()}.${k} = ${this.value(1)};`, `delete ${v}.${k};`])} ${this.see(`${v}.${k}`)}; ${this.see(v)}; } else { ${this.see(`${v}.${k}`)}; }`); },
      () => safe(`for (const k in ${v}) { tick(); ${this.see("k")}; ${this.see(`${v}[k]`)}; }`), () => safe(`for (const x of [${this.value(1)}, ${v}, ${this.v()}]) { tick(); ${r.chance(0.5) ? safe(`Object.setPrototypeOf(x, ${this.above(0)});`) : ""} ${this.see(this.look("x"))}; }`),
      () => { const f = `f${this.n++}`; return `const ${f} = (a: any, b?: any): any => { ${r.pick([`return Object.setPrototypeOf(a, b ?? ${this.alloc()});`, `const it: any = { $: 0, __proto__: a, own: b }; return it;`, `return Object.defineProperty(Object.create(a), "$", { value: 0 });`, `a.q = b; return a;`])} }; ${safe(`${v} = ${f}(${this.v()}, ${this.value(1)}); ${this.see(this.look(v))};`)} ${safe(`${this.see(this.look(`${f}(${this.value(1)})`))};`)}`; },
    ])();
  }
}
