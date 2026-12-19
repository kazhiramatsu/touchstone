// Small programs about classes: tags handed up through `super(...)`, constructors copied for every class that runs them,
// closures and functions inside them, classes made anew by every call, and the tests that tell their instances apart.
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
    if (!parent || r.chance(0.3)) parts.push(`look(): any { ${this.see("this")}; ${r.chance(0.5) ? `if (this.kind === ${this.tag()}) { ${this.see("this")}; } else { ${this.see("this")}; }` : ""} return ${r.pick(["this", "this.held"])}; }`);
    this.cs.push(name);
    return `class ${name}${parent ? ` extends ${parent}` : ""} { ${parts.join(" ")} }`;
  }
  v() { return this.r.pick(this.vs); }
  make() { const r = this.r, c = r.pick(this.cs), a = () => r.pick([this.tag(), this.vs.length ? this.v() : this.tag(), this.tag()]); return `new ${c}(${r.pick(["", a(), `${a()}, ${a()}`])})`; }
  value() { const r = this.r; return r.pick([() => this.v(), () => this.v(), () => this.make(), () => `${this.v()}.held`, () => `${this.v()}.look()`, () => `new (${this.v()}.constructor)(${r.pick(["", this.tag()])})`])(); }
  test(v) {
    const r = this.r;
    return r.pick([() => `${v}.kind === ${this.tag()}`, () => `${v}.kind !== ${this.tag()}`, () => `${this.tag()} === ${v}?.kind`, () => `${v}["kind"] === ${this.tag()}`, () => `${v} instanceof ${r.pick(this.cs)}`, () => `!(${v} instanceof ${r.pick(this.cs)})`, () => `"${r.pick(["held", "look", "t", "zz"])}" in ${v}`, () => `${v}.kind === ${this.v()}.kind`, () => `(${this.test(v)} && ${this.test(v)})`, () => `(${this.test(v)} || ${this.test(v)})`, () => `${v}.constructor === ${r.pick(this.cs)}`])();
  }
  statement(d) {
    const r = this.r;
    if (d <= 0) return `${this.see(this.value())};`;
    const v = this.v();
    return r.pick([
      () => `${this.see(this.value())};`, () => `${v} = ${this.value()}; ${this.see(v)};`, () => `${v}.held = ${this.value()};`, () => `${v}.kind = ${this.tag()};`,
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
