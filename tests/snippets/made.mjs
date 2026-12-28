// Functions as objects: what `new` makes of them, what stands on their `prototype` and on themselves, functions called with the
// `this` that another has made, `new.target`, and what tests say of it.
export const HEAD = `let fuel = 0;
const tick = (): void => { if (--fuel < 0) throw new Error("fuel"); };
const see = (_id: number, _v: any): any => { };
const known = (_v: any, _name: any): void => { };
`;
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  alloc() { return `new K${this.i}_${this.ks++}()`; }
  snippet(i) {
    const r = this.r; this.i = i; this.ids = new Set(); this.ks = 0; this.n = 0; this.vs = []; this.fs = []; this.cs = [];
    const out = [], names = Array.from({ length: 2 + r.below(3) }, (_, k) => `f${k}`);
    if (r.chance(0.3)) this.cs.push(`C${i}`);
    // (a function may name one that is made after it: it is called later)
    this.fs = names;
    for (const f of names) { out.push(this.functionText(f)); if (r.chance(0.9)) out.push(`if (${f}.prototype) ${f}.prototype.$ = 0;`); }
    for (let k = 0, n = 2 + r.below(2); k < n; k++) { const v = `v${k}`; out.push(`let ${v}: any = ${r.chance(0.7) ? `(() => { try { return ${this.made()}; } catch { } })()` : this.alloc()};`); this.vs.push(v); }
    for (let k = 0, n = 4 + r.below(6); k < n; k++) out.push(this.statement(2));
    out.push(...this.vs.filter(() => r.chance(0.5)).map((v) => `try { ${this.see(this.look(v))}; } catch { }`));
    const top = this.cs.map((c) => `class ${c} extends P${i} { m(): any { ${this.see("this")}; return this.p; } p: any = ${this.alloc()}; [k: string]: any; }`);
    const text = `class P${i} { constructor() { known(this, new.target.name); } } ${Array.from({ length: this.ks }, (_, k) => `class K${i}_${k} extends P${i} { }`).join(" ")}\n${top.join("\n")}\nfunction s${i}(n: number): any { ${out.join("\n")} }`;
    return { text, call: `s${i}(0); fuel = 60; s${i}(1)`, ids: this.ids };
  }
  v() { return this.r.pick(this.vs); }
  f() { return this.r.pick(this.fs); }
  data() { return this.r.pick(["p", "p", "q", "o"]); }
  value() { const r = this.r; return r.pick([() => this.alloc(), () => this.alloc(), () => this.f(), () => (this.vs.length ? this.v() : this.alloc()), () => `{ $: 0, ${this.data()}: ${this.alloc()} }`])(); }
  /** What a function does with a \`this\` that may be anything, and gives back. */
  body(own = this.f()) {
    const r = this.r, out = ["tick();", "if (new.target) this.$ = 0;"];
    const step = () => r.pick([
      () => `this.${this.data()} = ${r.pick([this.alloc(), "x", "x", "this", "new.target"])};`, () => `this.${this.data()} = ${this.alloc()};`,
      () => `${this.f()}.${r.pick(["call(this, x)", "apply(this, [x])", "call(this)", `call(${this.alloc()}, this)`])};`, () => `${this.see(r.pick(["this", "this", "new.target", "x", `this?.${this.data()}`]))};`,
      () => `this.n = ${r.pick([`(): any => this`, `(): any => new.target`, `function (this: any): any { return this; }`])};`, () => `if (!new.target) return new (${own} as any)(x);`,
      () => `if (this instanceof ${this.f()}) ${this.see("this")};`, () => `if (new.target === ${this.f()}) ${this.see("x")};`,
    ])();
    for (let k = 0, n = r.below(4); k < n; k++) out.push(step());
    if (r.chance(0.35)) out.push(`return ${r.pick(["this", "x", "5", "undefined", this.alloc(), `this.${this.data()}`, `{ $: 0, ${this.data()}: ${this.alloc()} }`, "[this]"])};`);
    return `{ ${out.join(" ")} }`;
  }
  functionText(f) {
    const r = this.r;
    return r.pick([
      () => `function ${f}(this: any, x?: any): any ${this.body(f)}`, () => `function ${f}(this: any, x?: any): any ${this.body(f)}`, () => `function ${f}(this: any, x?: any): any ${this.body(f)}`,
      () => `const ${f}: any = function (this: any, x?: any): any ${this.body(f)};`, () => `const ${f}: any = function own(this: any, x?: any): any ${this.body("own")};`,
      () => (r.chance(0.4) ? `const ${f}: any = (x?: any): any => { tick(); return ${r.pick(["x", this.alloc()])}; };` : `function ${f}(this: any, x?: any): any ${this.body(f)}`),
      () => (r.chance(0.4) ? `const ${f}: any = { m(this: any, x?: any): any { tick(); ${this.see("this")}; return ${r.pick(["x", "this", this.alloc()])}; } }.m;` : `function ${f}(this: any, x?: any): any ${this.body(f)}`),
    ])();
  }
  method() { return `function (this: any, x?: any): any ${this.body()}`; }
  /** An object made by a function, or with what one has for its prototype. */
  made() {
    const r = this.r, f = this.f(), x = () => (r.chance(0.5) ? this.value() : "");
    return r.pick([
      () => `new (${f} as any)(${x()})`, () => `new (${f} as any)(${x()})`, () => `new (${f} as any)(${x()})`, () => `Reflect.construct(${f}, [${x()}])`, () => `new (${f}.bind(${this.v()}${r.pick(["", `, ${this.value()}`])}) as any)(${x()})`, () => `new (${f}.bind(null).bind(${this.v()}, ${this.value()}) as any)(${x()})`, () => `Reflect.construct(${f}${r.pick(["", ".bind(null)"])}, [${x()}], ${this.f()})`,
      () => `Object.defineProperty(Object.create(${f}.prototype ?? { }), "$", { value: 0 })`, () => (this.cs.length ? `new ${this.cs[0]}()` : `new (${f} as any)()`),
    ])();
  }
  /** What is found in an object, by one of the ways to ask. */
  look(v) {
    const r = this.r, k = this.data();
    return r.pick([
      () => `${v}.${k}`, () => `${v}.${k}`, () => `${v}["${k}"]`, () => `${v}.g`, () => `${v}.m()`, () => `${v}.m(${this.alloc()})`, () => `${v}.m?.()`, () => `${v}.n()`, () => `${v}.${k}?.${this.data()}`, () => `${v}[["${k}", "g"][n]]`, () => `${v}[["m", "n"][n]]?.()`,
      () => `Object.getPrototypeOf(${v})`, () => `${v}.constructor`, () => `({ ...${v} } as any).${k}`, () => `Object.values(${v})[n]`, () => `(({ ${k}: x }: any): any => x)(${v})`, () => `Object.assign({ $: 0 } as any, ${v}).${k}`, () => `${v}`, () => `(\`\${${v}}\`, ${v}.q)`,
    ])();
  }
  /** What is found on a function. */
  asked(f) {
    const r = this.r, k = this.data();
    return r.pick([
      () => `${f}.${k}`, () => `${f}.${k}`, () => `${f}.prototype`, () => `${f}.prototype.${k}`, () => `${f}.prototype.${k}`, () => `${f}.prototype.m()`, () => `${f}.prototype.constructor`, () => `${f}.m()`, () => `${f}.m(${this.alloc()})`, () => `${f}.g`,
      () => `${f}[["${k}", "g"][n]]`, () => `({ ...${f} } as any).${k}`, () => `Object.values(${f})[n]`, () => `Object.entries(${f})[n]?.[1]`, () => `(({ ${k}: x }: any): any => x)(${f})`, () => `${f}(${this.alloc()})`, () => `${f}.call(${this.v()}, ${this.alloc()})`, () => `${f}.apply(${this.v()}, [${this.alloc()}])`,
      () => `${f}.bind(${this.v()}, ${this.alloc()})()`, () => `Object.getOwnPropertyDescriptor(${f}, "${r.pick([k, "prototype"])}")?.value`, () => `(\`\${${f}}\`, ${f}.q)`, () => `JSON.stringify({ f: ${f} })`,
    ])();
  }
  /** Something is put on the function's \`prototype\`, or in its place. */
  above(f) {
    const r = this.r, g = this.f(), k = this.data();
    return r.pick([
      () => `${f}.prototype.${k} = ${this.value()};`, () => `${f}.prototype.m = ${this.method()};`, () => `${f}.prototype.m = ${this.method()};`, () => `${f}.prototype.constructor = ${r.pick([f, f, g])};`,
      () => `${f}.prototype = { $: 0, ${k}: ${this.value()}, m(this: any, x?: any): any ${this.body()}, get g(): any { return this.${this.data()}; } };`, () => `${f}.prototype = Object.defineProperty(Object.create(${g}.prototype), "$", { value: 0 });`,
      () => `${f}.prototype = new (${g} as any)();`, () => `${f}.prototype = ${r.pick([g + ".prototype", "undefined", "null", "5", ...this.cs.map((c) => `${c}.prototype`)])};`, () => `Object.setPrototypeOf(${f}.prototype, ${g}.prototype);`,
      () => `Object.defineProperty(${f}.prototype, "${r.pick(["g", "p"])}", { get(this: any): any { tick(); ${this.see("this")}; return ${this.alloc()}; }, configurable: true });`, () => `Object.assign(${f}.prototype, { $: 0, ${k}: ${this.value()} });`,
      () => `${f}.prototype[["${k}", "m"][n]] = ${this.method()};`, () => `delete ${f}.prototype.${r.pick([k, "m", "constructor"])};`, () => `Object.defineProperty(${f}, "prototype", { value: { $: 0, ${k}: ${this.alloc()} } });`,
    ])();
  }
  /** Something is put on the function itself. */
  own(f) {
    const r = this.r, k = this.data();
    return r.pick([
      () => `${f}.${k} = ${this.value()};`, () => `${f}.${k} = ${this.value()};`, () => `${f}.m = ${this.method()};`, () => `${f}[["${k}", "m"][n]] = ${this.value()};`, () => `delete ${f}.${k};`, () => `Object.assign(${f}, { ${k}: ${this.value()} });`,
      () => `Object.defineProperty(${f}, "${r.pick(["g", "p"])}", { ${r.pick([`value: ${this.value()}, writable: true`, `get(this: any): any { tick(); ${this.see("this")}; return ${this.alloc()}; }`])}, enumerable: true, configurable: true });`,
      () => `${f}.toString = (): any => { ${f}.q = ${this.alloc()}; return "f"; };`, () => `${f}.toJSON = (): any => { ${f}.q = ${this.alloc()}; return 1; };`, () => `${f}.${r.pick(["call", "apply", "bind"])} = ${this.method()};`,
    ])();
  }
  test(v) {
    const r = this.r;
    return r.pick([() => `${v} instanceof ${this.f()}`, () => `${v} instanceof ${this.f()}`, () => `!(${v} instanceof ${this.f()})`, () => `"${r.pick(["p", "m", "g", "constructor"])}" in ${v}`, () => `${v}.constructor === ${this.f()}`, () => `Object.getPrototypeOf(${v}) === ${this.f()}.prototype`, () => `${v}.${this.data()} === undefined`, () => `!${this.f()}.${this.data()}`, () => `typeof ${v}.${this.data()} === "function"`, () => `${v} === ${this.f()}`])();
  }
  statement(d) {
    const r = this.r, v = this.v(), f = this.f(), safe = (s) => `try { ${s} } catch { }`;
    if (d <= 0) return safe(`${this.see(this.look(v))};`);
    return r.pick([
      () => safe(`${this.see(this.look(v))};`), () => safe(`${this.see(this.look(v))};`), () => safe(`${this.see(this.asked(f))};`), () => safe(`${this.see(this.asked(f))};`), () => safe(this.above(f)), () => safe(this.above(f)), () => safe(this.above(f)), () => safe(this.own(f)), () => safe(this.own(f)),
      () => safe(`${v} = ${this.made()};`), () => safe(`${v} = ${this.made()};`), () => safe(`${this.see(this.made())};`), () => safe(`${v}.${r.pick([this.data(), "m"])} = ${this.value()};`), () => safe(`${v} = ${this.look(this.v())} ?? ${this.alloc()};`), () => safe(`${v} = ${this.asked(f)} ?? ${this.alloc()};`),
      () => safe(`if (${this.test(v)}) { ${this.see(v)}; ${this.statement(d - 1)} } else { ${this.see(v)}; ${this.statement(d - 1)} }`),
      () => { const k = this.data(); return safe(`if (${r.pick([`!${f}.${k}`, `!${f}.prototype.${k}`, `!${v}.${k}`])}) { ${r.pick([this.own(f), this.above(f), `${v} = ${this.made()};`])} ${this.see(r.pick([`${f}.${k}`, `${f}.prototype.${k}`, `${v}.${k}`]))}; }`); },
      () => safe(`for (const k in ${r.pick([v, f])}) { tick(); ${this.see(`${v}[k]`)}; ${this.see(`(${f} as any)[k]`)}; }`), () => safe(`for (const x of [${f}, ${this.f()}] as any[]) { tick(); ${this.see(r.pick(["new x()", "x.p", "x.prototype", "x.prototype?.p", "x()", "x.m?.()"]))}; }`),
    ])();
  }
}
