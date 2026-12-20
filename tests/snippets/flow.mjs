// Small programs about what is known of a variable after a test.
const C = ["A", "B", "D"];
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  snippet(i) {
    const r = this.r;
    this.i = i; this.ks = []; this.ids = new Set(); this.n = 0; this.owner = "s"; this.fixed = new Set(); this.by = new Map(); this.fn = 1; this.loop = 0; this.sw = 0; this.labels = []; this.budget = 9 + r.below(8); this.calls = [];
    this.vars = ["x", "y"];
    // each variable is assigned by one function: by the outer one, by f, or by a closure now and then
    this.by.set("x", r.pick(["s", "f", "f", "g"])); this.by.set("y", r.pick(["s", "f", "g", "g"]));
    const start = `let x: any = ${this.alloc()}, y: any = ${this.alloc()};`;
    const fs = [];
    for (const f of r.chance(0.6) ? ["f", "g"] : ["f"]) {
      this.owner = f; this.fn++; const vars = this.vars; this.vars = [...vars]; this.calls = fs.length ? ["f(n - 1)", "g(n - 1)"] : ["f(n - 1)"];
      const p = r.chance(0.3) ? (this.vars.push("p"), this.by.set("p", f), `, p: any = ${this.expr(1)}`) : "";
      fs.push(`function ${f}(n: number${p}): any { tick(); if (n < 0) return; ${this.statements(1 + r.below(3), 2)} ${r.chance(0.5) ? `return ${this.v()};` : ""} }`);
      this.vars = vars; this.fn--;
    }
    this.owner = "s"; this.calls = fs.length > 1 ? ["f(1)", "g(1)", "f(2)"] : ["f(1)", "f(2)"];
    if (r.chance(0.15)) this.calls.push(`s${i}(n - 1)`);
    const body = `${this.statements(1 + r.below(3), 2)} ${r.pick(this.calls)};`;
    const text = `${this.ks.map((b, k) => `class K${i}_${k} extends ${b} { } `).join("")}\nfunction s${i}(n: number): any { tick(); if (n < 0) return; ${start} ${fs.join(" ")} ${body} }`;
    return { text, call: `s${i}(1)`, ids: this.ids };
  }
  alloc() { this.ks.push(this.r.pick(C)); return `new K${this.i}_${this.ks.length - 1}()`; }
  name(p) { return `${p}${this.n++}`; }
  v() { return this.r.pick(this.vars); }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  target() { const m = this.vars.filter((v) => !this.fixed.has(v) && (this.by.get(v) ?? this.owner) === this.owner); return m.length ? this.r.pick(m) : undefined; }
  make() { return this.r.chance(0.9) ? this.alloc() : this.r.chance(0.6) ? this.v() : this.r.pick(["undefined", "\"s\"", "1"]); }
  set() { const w = this.target(); return w ? (this.r.chance(0.75) ? `(${w} = ${this.make()})` : this.apart(w)) : this.r.pick(this.calls) ?? "0"; }
  /** An assignment by a pattern, which reads variables before, between and after what it stores. */
  apart(w) {
    const r = this.r, s = () => this.see(this.v()), z = this.target() ?? w;
    return r.pick([
      () => `([${w}] = [${this.make()}])`, () => `({ k: ${w} } = { k: ${this.make()} })`, () => `({ ${w} } = { ${w}: ${this.make()} })`, () => `([${w} = ${this.make()}] = [])`, () => `([, ...[${w}]] = [0, ${this.make()}])`,
      () => `([${w}, ${z}] = [${z}, ${w}])`, () => `([${w}, this_.q = ${s()}] = [${this.make()}])`, () => `([this_.q = ${s()}, ${w}] = [undefined, ${this.make()}])`, () => `([this_.q = ${s()}] = [(${w} = ${this.make()}, undefined)])`,
      () => `({ k: this_.q = ${s()}, l: { m: ${w} }, n: this_.r = ${s()} } = { l: { m: ${this.make()} } })`, () => `([{ k: this_.q = ${s()} } = (${w} = ${this.make()}, {})] = [])`, () => `([this_[(${s()}, "q")], this_.r = (${w} = ${this.make()}, ${s()})] = [0])`,
    ])().replace(/this_/g, "(({}) as any)");
  }
  scope(f) { const v = this.vars; this.vars = [...v]; try { return f(); } finally { this.vars = v; } }
  inside(o, f) { const k = [this.owner, this.fn, this.loop, this.sw, this.labels]; this.owner = o; this.fn++; this.loop = 0; this.sw = 0; this.labels = []; try { return this.scope(f); } finally { [this.owner, this.fn, this.loop, this.sw, this.labels] = k; } }
  statements(n, d) { return Array.from({ length: n }, () => this.statement(d)).join(" "); }
  block(d) { return `{ ${this.scope(() => this.statements(1 + this.r.below(2), d))} }`; }
  jump() {
    const w = [`return ${this.v()};`, "return;", "throw 0;"];
    if (this.loop) w.push("break;", "continue;", "break;", "continue;");
    if (this.sw) w.push("break;", "break;");
    for (const l of this.labels) w.push(l.endsWith("*") ? `continue ${l.slice(0, -1)};` : `break ${l};`);
    return this.r.pick(w);
  }
  statement(d) {
    const r = this.r;
    if (d <= 0 || --this.budget < 0) return r.chance(0.6) ? `${this.see(this.v())};` : `${this.effect(0)};`;
    const e = d - 1;
    return r.pick([
      () => { const v = this.v(); return `if (${this.about(v)}) { ${this.effect(1)}; ${this.see(v)}; } ${r.chance(0.5) ? `else { ${this.see(v)}; ${this.effect(1)}; ${this.see(v)}; }` : ""}`; },
      () => { const v = this.v(); return `if (${this.about(v)}) { ${this.effect(1)}; ${this.see(v)}; } ${r.chance(0.5) ? `else { ${this.see(v)}; ${this.effect(1)}; ${this.see(v)}; }` : ""}`; },
      () => `if (${this.test(1)}) ${this.block(e)}${r.chance(0.4) ? ` else ${this.block(e)}` : ""}`,
      () => `if (${this.test(1)}) ${this.block(e)}${r.chance(0.4) ? ` else ${this.block(e)}` : ""}`,
      () => { const v = this.v(); return `if (${this.about(v)}) { ${r.chance(0.3) ? `${this.effect(1)}; ` : ""}${this.jump()} }${r.chance(0.3) ? ` else { ${this.effect(1)}; }` : ""} ${this.see(v)}; ${this.effect(1)}; ${this.see(v)};`; },
      () => `if (${this.test(1)}) { ${this.jump()} } ${this.see(this.v())};`,
      () => { const w = this.target(); return w ? `if (n === ${r.below(2)}) ${w} = ${this.make()};` : `${this.effect(1)};`; },
      () => `${this.effect(2)}; ${this.see(this.v())};`,
      () => { const v = this.name("v"), k = r.pick(["let", "const", "var"]), s = `${k} ${v}: any = ${this.expr(1)};`; this.vars.push(v); this.by.set(v, this.owner); if (k === "const") this.fixed.add(v); return s; },
      () => {
        const v = this.name("v"), w = this.name("v"), k = r.pick(["let", "const", "var"]), x = this.v(), t = this.target(), or = t && r.chance(0.5) ? `(${t} = ${this.make()}, undefined)` : "undefined";
        const s = r.pick([() => `${k} [${v}, ${w} = ${x}]: any = [${this.expr(1)}, ${or}];`, () => `${k} { k: ${v}, l: { m: ${w} = ${x} } = {} }: any = { k: ${this.expr(1)}, l: ${or} };`, () => `${k} { k: ${v} = ${x}, [${this.see(this.v())} ? "l" : "m"]: ${w} = ${v} }: any = { k: ${or} };`])();
        this.vars.push(v, w); for (const n of [v, w]) { this.by.set(n, this.owner); if (k === "const") this.fixed.add(n); }
        return `${s} ${this.see(v)}; ${this.see(w)};`;
      },
      () => {
        this.sw++;
        const v = this.v(), t = this.scope(() => `switch (typeof ${v}) { ${["case \"object\":", "case \"string\":", "default:"].filter(() => r.chance(0.85)).sort(() => r.next() - 0.5).map((k) => `${k} ${this.see(v)}; ${r.chance(0.6) ? this.statement(e) : ""} ${r.chance(0.5) ? "break;" : ""}`).join(" ")} }`);
        this.sw--;
        return t;
      },
      () => this.looped(e), () => this.looped(e),
      () => {
        this.sw++;
        const v = this.v(), t = this.scope(() => {
          const ks = [r.pick(["case \"a\":", "case E.a:", `case ${this.effect(0)} && "a":`]), r.pick(["case \"b\":", "case E.b:", `case ${this.effect(0)} && "b":`]), "default:"].filter(() => r.chance(0.85));
          ks.sort(() => r.next() - 0.5);
          return `switch (${v}.t) { ${ks.map((k) => `${k} ${this.see(this.v())}; ${r.chance(0.6) ? this.statement(e) : ""} ${r.chance(0.5) ? "break;" : ""}`).join(" ")} }`;
        });
        this.sw--;
        return t;
      },
      () => `try ${this.block(e)} ${r.pick([() => `catch ${this.block(e)}`, () => `catch ${this.block(e)} finally ${this.block(e)}`, () => `finally ${this.block(e)}`])()} ${this.see(this.v())};`,
      () => { const l = this.name("L"); this.labels.push(l); const b = this.block(e); this.labels.pop(); return `${l}: ${b} ${this.see(this.v())};`; },
      () => {
        const k = this.name("k"), v = this.v(), kind = r.below(4), body = this.inside(k, () => (r.chance(0.5) ? `${this.see(v)};` : `${this.see(v)}; ${this.effect(1)};`));
        const make = kind === 0 ? `const ${k} = (): any => { tick(); ${body} };` : kind === 1 ? `function ${k}(): any { tick(); ${body} }` : kind === 2 ? `class ${k}_ { f: any = ${this.see(v)}; g: any = ${this.inside(k, () => this.effect(0))}; } const ${k} = (): any => new ${k}_();` : `const ${k}_: any = { valueOf(): any { tick(); ${body} return 1; } }; const ${k} = (): any => +${k}_;`;
        const early = kind === 1 && r.chance(0.5) ? `${k}(); ` : "";
        return `{ ${early}${r.chance(0.6) ? `if (${this.about(v)}) { ${make} ${k}(); ${this.effect(1)}; ${k}(); ${this.see(v)}; }` : `${make} if (${this.about(v)}) { ${k}(); ${this.see(v)}; } ${k}();`} ${this.see(v)}; }`;
      },
    ])();
  }
  looped(e) {
    const r = this.r;
    this.loop++;
    const l = r.chance(0.3) ? this.name("M") : undefined; if (l) this.labels.push(`${l}*`, l);
    const b = () => this.scope(() => `${this.statement(e)} ${r.chance(0.5) ? this.statement(e) : ""}`);
    const t = r.pick([
      () => `for (let i = 0; i < 2; i++) { tick(); ${b()} }`,
      () => `while (${this.test(1)}) { tick(); ${b()} }`,
      () => `do { tick(); ${b()} } while (${this.test(1)});`,
      () => `for (; ${this.test(0)}; ${this.effect(1)}) { tick(); ${b()} }`,
      () => { const v = this.name("v"), k = r.pick(["let", "const", "var"]), xs = `[${this.expr(0)}, ${this.expr(0)}]`; this.by.set(v, this.owner); if (k === "const") this.fixed.add(v); const vars = this.vars; this.vars = [...vars, v]; const s = `for (${k} ${v} of ${xs}) { tick(); ${this.see(v)}; ${b()} }`; this.vars = k === "var" ? this.vars : vars; return s; },
      () => { const w = this.target(); return w ? `for (${r.pick([`[${w}]`, `{ 0: ${w} }`, `[, ${w} = ${this.v()}]`])} of [[${this.expr(0)}], [${this.expr(0)}, ${this.expr(0)}]]) { tick(); ${this.see(w)}; ${b()} }` : `for (let i = 0; i < 2; i++) { tick(); ${b()} }`; },
      () => { const w = this.target(); return w ? `for (${w} of [${this.expr(0)}, ${this.expr(0)}]) { tick(); ${this.see(w)}; ${b()} }` : `for (let i = 0; i < 2; i++) { tick(); ${b()} }`; },
      () => { const v = this.name("v"), init = this.expr(0); this.by.set(v, this.owner); const vars = this.vars; this.vars = [...vars, v]; const s = `for (let ${v}: any = ${init}; ${this.about(v)}; ${r.chance(0.8) ? `${v} = ${this.make()}` : this.effect(1)}) { tick(); ${this.see(v)}; ${b()} }`; this.vars = vars; return s; },
    ])();
    if (l) { this.labels.pop(); this.labels.pop(); }
    this.loop--;
    return `${l ? `${l}: ` : ""}${t} ${this.see(this.v())};`;
  }
  effect(d) {
    const r = this.r, call = () => r.pick(this.calls);
    if (d <= 0) return r.chance(0.55) ? this.set() : call();
    const e = () => this.effect(d - 1), s = () => this.see(this.v());
    return r.pick([
      () => this.set(), () => this.set(), () => this.set(), call, call, call,
      () => `[${s()}, ${e()}, ${s()}]`, () => `({ a: ${s()}, b: ${e()}, c: ${s()} })`, () => `((_a: any, _b: any): any => 0)(${e()}, ${s()})`, () => `(${e()}, ${s()})`,
      () => { const v = this.v(); return `(${this.about(v)} ? ${e()} : ${e()})`; }, () => { const v = this.v(); return `(${this.about(v)} && ${e()} && ${this.see(v)})`; }, () => { const v = this.v(); return `(${this.about(v)} || (${e()}, ${this.see(v)}))`; }, () => { const v = this.v(); return `(${this.about(v)} ? (${e()}, ${this.see(v)}) : (${this.see(v)}, ${e()}))`; },
      () => `(${this.v()} ?? ${e()})`, () => { const w = this.target(); return w ? `(${w} ${r.pick(["??=", "&&=", "||="])} ${this.make()})` : call(); },
      () => `(${this.v()}.own = ${e()})`, () => `[1, 2].map((): any => ${this.inside(this.name("c"), e)})`, () => `[2, 1].sort((): any => ${this.inside(this.name("c"), e)} ? 1 : 0)`, () => `\`\${${e()} ? 1 : 2}\``,
      () => `((_a: any = ${s()}, _b: any = ${this.inside(this.name("c"), e)}, _c: any = ${s()}): any => _a)()`, () => `new P()[${e()} ? "t" : "own"]`.replace(/^.*$/, `(${e()} ? ${s()} : ${s()})`),
    ])();
  }
  expr(d) { const r = this.r; return d <= 0 ? (r.chance(0.5) ? this.v() : this.make()) : r.pick([() => this.v(), () => this.make(), () => this.effect(1), () => { const v = this.v(); return `(${this.about(v)} ? ${v} : ${this.make()})`; }, () => r.pick(this.calls)])(); }
  about(v) { const r = this.r; return r.pick([() => `typeof ${v} ${r.pick(["===", "!==", "=="])} "${r.pick(["object", "object", "string", "undefined", "number"])}"`, () => `"object" !== typeof ${v}`, () => `${v} instanceof ${r.pick(C)}`, () => `${v} instanceof ${r.pick(C)}`, () => `!(${v} instanceof ${r.pick(C)})`, () => `${v}.t === ${r.pick(["\"a\"", "E.b", "undefined"])}`, () => `${v}.t !== ${r.pick(["\"a\"", "E.b"])}`, () => `"${r.pick(["own", "t", "zz"])}" in ${v}`])(); }
  test(d) {
    const r = this.r, t = () => this.about(this.v());
    if (d <= 0 || r.chance(0.5)) return t();
    return r.pick([() => `(${t()} && ${t()})`, () => `(${t()} || ${t()})`, () => `!(${t()} && ${t()})`, () => `!(${t()} || ${t()})`, () => `(${t()} && ${this.effect(1)})`, () => `(${this.effect(1)} && ${t()})`, () => `!(${t()} || !${this.effect(0)})`, () => `(${t()} || ${this.effect(0)})`])();
  }
}
