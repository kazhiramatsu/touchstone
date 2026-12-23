// Small programs about classes: tags handed up through `super(...)`, constructors that several classes run, accessors,
// private names, what a class has itself, `super.m()`, closures and functions inside them, classes made anew by every call
// or written as expressions, and the tests that tell their instances apart.
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  snippet(i) {
    const r = this.r;
    this.i = i; this.ids = new Set(); this.n = 0; this.cs = []; this.vs = [];
    const tops = [], out = [], enums = r.chance(0.5);
    this.tags = enums ? [`T${i}.a`, `T${i}.b`, `T${i}["c"]`, `T${i}.d`] : ["\"a\"", "\"b\"", "1", "true"];
    const root = `R${i}`;
    if (enums) tops.push(`${r.pick(["", "const "])}enum T${i} { a${r.pick(["", " = 1", " = -1"])}, b${r.pick(["", " = 5", " = 1 << 2"])}, c = ${r.pick(["\"c\"", "a", "a | b"])}, d = "d" }`);
    tops.push(this.classText(root, undefined));
    for (let k = 0, n = 2 + r.below(4); k < n; k++) tops.push(this.classText(`C${i}_${k}`, r.pick(this.cs)));
    for (let k = 0, n = 2 + r.below(3); k < n; k++) { const v = `v${k}`; out.push(`let ${v}: any = ${this.make()}; ${this.see(v)};`); this.vs.push(v); }
    for (let k = 0, n = 3 + r.below(5); k < n; k++) out.push(this.statement(2));
    const text = `${tops.join("\n")}\nfunction s${i}(n: number): any { tick(); ${out.join(" ")} }`.replace(/\n(?=class|const enum|enum)/g, " ");
    return { text: text.replace(/^([^\n]*)\n/, "$1\n"), call: `s${i}(1)`, ids: this.ids };
  }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  tag() { const r = this.r; return r.pick(this.tags); }
  classText(name, parent, known = []) {
    const r = this.r, parts = [], p = r.pick(["t", "k", "u"]);
    if (!parent) parts.push(`kind: any; held: any${r.chance(0.5) ? " = undefined" : ""};`);
    if (r.chance(0.3)) parts.push(`${parent ? "override " : ""}held: any = ${known.length ? r.pick(known) : "undefined"};`);
    const has = !parent || r.chance(0.7);
    if (has) {
      const ps = [`${r.chance(0.2) ? "public " : ""}${p}?: any`, `w${r.chance(0.3) ? `: any = ${this.tag()}` : "?: any"}`].slice(0, 1 + r.below(2)), w = ps.length > 1 ? "w" : p;
      const inner = [];
      if (r.chance(0.2)) inner.push(`const go = (): any => { ${parent ? `super(${r.pick([this.tag(), p, `${this.tag()}, ${w}`])});` : `this.kind = ${p};`} };`, "go();");
      else if (parent) inner.push(`${r.chance(0.2) ? `${this.see(p)}; ` : ""}super(${r.pick([this.tag(), this.tag(), p, `${this.tag()}, ${p}`, `${w}, ${p}`, ""])});`);
      if (!parent) inner.push(`this.kind = ${p};`); else if (r.chance(0.25)) inner.push(`this.kind = ${this.tag()};`);
      if (r.chance(0.5)) inner.push(`this.held ${r.pick(["=", "=", "??="])} ${w};`);
      if (r.chance(0.4)) inner.push(`${this.see("this")};`);
      if (r.chance(0.3)) inner.push(`const f = (x: any): any => { ${this.see("x")}; return ${r.pick(["x", "this", w])}; }; ${this.see(`f(${r.pick([p, w, "this"])})`)};`);
      if (r.chance(0.2)) inner.push(`function g(x?: any): any { return x ?? ${w}; } ${this.see("g()")}; ${this.see(`g(${p})`)};`);
      if (r.chance(0.3)) inner.push(`if (this.kind === ${this.tag()}) { ${this.see("this")}; }`);
      if (r.chance(0.2)) inner.push("this.look();");
      parts.push(`constructor(${ps.join(", ")}) { ${inner.join(" ")} }`);
    }
    if (r.chance(0.25)) parts.push(`#own: any = ${r.pick(["undefined", "this", ...known])}; get held2(): any { ${this.see("this")}; return this.#own; } set held2(x: any) { ${this.see("x")}; this.#own = x; } mine(o: any): any { return #own in o ? o.#own : this; }`);
    if (r.chance(0.2)) parts.push(`get look2(): any { ${this.see("this")}; return ${r.pick(["this", "this.held", "(): any => this"])}; }`);
    if (r.chance(0.25)) parts.push(`static one: any = ${r.pick(["undefined", "this", `(${this.see("this")}, 1)`])}; static of(x?: any): any { ${this.see("this")}; ${r.chance(0.5) ? "this.one = x; " : ""}return ${r.pick(["this.one", "this", "x", "new this(x)"])}; }`);
    if (r.chance(0.1)) parts.push(`static { const it: any = this; ${this.see("it")}; it.two = it.one; }`);
    if (parent && r.chance(0.3)) parts.push(`up(x?: any): any { ${this.see("super.look()")}; const f = (): any => super.look(); return x ? f() : [super.held2, super["look"]][0]; }`);
    // (what is stored through `super`, by a setter there or as a property of its own)
    const k = () => r.pick(["held", "held2", "kind", "look2", "more"]), of = (k) => r.pick([`.${k}`, `.${k}`, `["${k}"]`, `[x ? "${k}" : "none"]`]);
    if (parent && r.chance(0.3)) { const a = k(); parts.push(`over(x?: any): any { super${of(a)} ${r.pick(["=", "=", "??="])} ${r.pick(["x", "this", this.tag()])}; ${this.see(`this.${r.pick([a, k()])}`)}; ${this.see(`super${of(k())}`)}; return ${r.pick([`this.${a}`, `super${of("look")}()`, `super${of(a)}`])}; }`); }
    if (parent && r.chance(0.2)) { const a = r.pick(["one", "two"]); parts.push(`static over(x?: any): any { super${of(a)} = ${r.pick(["x", "this", "super.of?.(x)"])}; ${this.see(`this.${a}`)}; return ${r.pick(["super.one", `super${of("two")}`, "this.one"])}; }`); }
    if (!parent || r.chance(0.3)) parts.push(`look(): any { ${this.see("this")}; ${r.chance(0.5) ? `if (this.kind === ${this.tag()}) { ${this.see("this")}; } else { ${this.see("this")}; }` : ""} return ${r.pick(["this", "this.held"])}; }`);
    this.cs.push(name);
    return `class ${name}${parent ? ` extends ${parent}` : ""} { ${parts.join(" ")} }`;
  }
  v() { return this.r.pick(this.vs); }
  make() { const r = this.r, c = r.pick(this.cs), a = () => r.pick([this.tag(), this.vs.length ? this.v() : this.tag(), this.tag()]); return `new ${c}(${r.pick(["", a(), `${a()}, ${a()}`])})`; }
  value() { const r = this.r; return r.pick([() => this.v(), () => this.v(), () => this.make(), () => `${this.v()}.held`, () => `${this.v()}.look()`, () => `${this.v()}.${r.pick(["held2", "look2", "look2?.()", "up?.()", "up?.(1)", "over?.()", `over?.(${this.v()})`, "more", `mine?.(${this.v()})`])}`, () => `(${r.pick(this.cs)} as any).${r.pick(["one", "two", "of?.()", `of?.(${this.v()})`, `over?.(${this.v()})`])}`, () => `new (class N${this.i}_${this.n++} extends ${r.pick(this.cs)} { f: any = ${this.v()}; look(): any { return [super.look(), this.f][${r.pick([0, 1])}]; } } as any)(${this.tag()}).look()`, () => `new (${this.v()}.constructor)(${r.pick(["", this.tag()])})`,
    // (a class's prototype, what a value inherits from, and a method with a prototype for \`this\`)
    () => `${r.pick(this.cs)}.prototype`, () => `Object.getPrototypeOf(${this.v()})`, () => `(${this.v()} as any).__proto__`, () => `Object.getPrototypeOf(${r.pick(this.cs)})`,
    () => `(${r.pick(this.cs)}.prototype as any).look()`])(); }
  test(v) {
    const r = this.r;
    return r.pick([() => `${v}.kind === ${this.tag()}`, () => `${v}.kind !== ${this.tag()}`, () => `${this.tag()} === ${v}?.kind`, () => `${v}["kind"] === ${this.tag()}`, () => `${v} instanceof ${r.pick(this.cs)}`, () => `!(${v} instanceof ${r.pick(this.cs)})`, () => `"${r.pick(["held", "look", "t", "zz"])}" in ${v}`, () => `${v}.kind === ${this.v()}.kind`, () => `(${this.test(v)} && ${this.test(v)})`, () => `(${this.test(v)} || ${this.test(v)})`, () => `${v}.constructor === ${r.pick(this.cs)}`, () => `${v} === ${r.pick(this.cs)}.prototype`, () => `Object.getPrototypeOf(${v}) === ${r.pick(this.cs)}.prototype`])();
  }
  statement(d) {
    const r = this.r;
    if (d <= 0) return `${this.see(this.value())};`;
    const v = this.v();
    return r.pick([
      () => `${this.see(this.value())};`, () => `${v} = ${this.value()}; ${this.see(v)};`, () => `${v}.held = ${this.value()};`, () => `${v}.held2 = ${this.value()}; ${this.see(`${v}.held2`)};`, () => `(${r.pick(this.cs)} as any).one = ${this.value()};`, () => `(${v} as any).held2 ??= ${this.value()};`, () => `${v}.kind = ${this.tag()};`,
      () => `if (${this.test(v)}) { ${this.see(v)}; ${this.statement(d - 1)} } else { ${this.see(v)}; ${this.statement(d - 1)} }`, () => `if (${this.test(v)}) { ${this.see(v)}; } else { ${this.see(v)}; }`,
      () => `for (const x of [${this.value()}, ${this.value()}, ${this.v()}]) { if (${this.test("x")}) ${this.see("x")}; else if (${this.test("x")}) ${this.see("x")}; else ${this.see("x")}; }`,
      () => `for (const x of [${this.value()}, ${this.value()}, ${this.v()}]) { if (!(${this.test("x")})) continue; ${this.see("x")}; if (${this.test("x")}) break; ${this.see("x")}; }`,
      () => { const cs = [this.tag(), this.tag(), undefined].filter(() => r.chance(0.9)).map((t) => `${t ? `case ${t}:` : "default:"} ${this.see("x")}; ${r.chance(0.5) ? "break;" : ""}`); return `for (const x of [${this.value()}, ${this.value()}, ${this.v()}]) { switch (x.kind) { ${cs.join(" ")} } }`; },
      () => {
        // a class of a function, made anew by every call
        const f = `m${this.n++}`, L = `L${this.n++}`, cs = this.cs, vs = this.vs;
        this.cs = [...cs]; this.vs = [...vs, "a"];
        const body = `${this.classText(L, r.chance(0.7) ? r.pick(cs) : undefined, ["a"])} const it: any = ${this.make()}; ${this.see("it")}; if (a instanceof ${L}) { ${this.see("a")}; } else { ${this.see("a")}; } if (${this.test("a")}) { ${this.see("a")}; } return ${r.pick(["it", `new ${L}(a)`, `new ${L}(${this.tag()}, a)`, "a"])};`;
        this.cs = cs; this.vs = vs;
        return `const ${f} = (a: any): any => { ${body} }; ${v} = ${f}(${this.v()}); ${this.see(v)}; ${this.see(`${f}(${v})`)}; ${this.see(`${f}(${f}(${this.v()}))`)};`;
      },
    ])();
  }
}
