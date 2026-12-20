// Small programs about names: few of them, declared in every way and read from everywhere. Every value made is of its own class.
const V = ["x", "y", "z"], F = ["f", "g"];
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  snippet(i) {
    const r = this.r;
    this.i = i; this.ks = 0; this.ids = new Set(); this.n = 0; this.scopes = []; this.budget = 16 + r.below(10); this.self = false; this.classes = []; this.depth = 0; this.ctor = false;
    this.open(true);
    this.declare("x", "let"); this.declare("y", "let"); this.declare("n", "param");
    const start = `let x: any = ${this.alloc()}, y: any = ${this.alloc()};`;
    const body = `${start} ${this.statements(3 + r.below(3), 2)} ${this.use()}`;
    this.close();
    const text = `${Array.from({ length: this.ks }, (_, k) => `class K${i}_${k} extends ${r.pick(["A", "B"])} { } `).join("")}\nfunction s${i}(n: number): any { tick(); if (n < 0) return; ${body} }`;
    return { text, call: `s${i}(1)`, ids: this.ids };
  }
  open(fn) { this.scopes.push({ names: new Map(), used: new Set(), fn }); }
  close() { const s = this.scopes.pop(), up = this.scopes.at(-1); if (up) for (const u of s.used) if (!s.names.has(u)) up.used.add(u); }
  declare(n, how) { this.scopes.at(-1).names.set(n, how); }
  visible(pool, assignable = false) { const seen = new Set(), out = []; for (let i = this.scopes.length - 1; i >= 0; i--) for (const [n, how] of this.scopes[i].names) if (!seen.has(n)) { seen.add(n); if (pool.includes(n) && (!assignable || how !== "const" && how !== "function")) out.push(n); } return out; }
  free(pool, how) {
    const s = this.scopes.at(-1);
    return this.r.pick(pool.filter((n) => !s.names.has(n) && (how === "function" || how === "class" || !s.used.has(n) || this.r.chance(0.15))).concat([undefined]));
  }
  freeVar(pool) { return this.r.pick(pool.filter((n) => { for (let i = this.scopes.length - 1; i >= 0; i--) { const s = this.scopes[i], how = s.names.get(n); if (how !== undefined && how !== "var" && how !== "param") return false; if (s.fn) return true; } return true; }).concat([undefined])); }
  alloc() { return `new K${this.i}_${this.ks++}()`; }
  name(p) { return `${p}${this.n++}`; }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  val() { const v = this.visible(V); if (!v.length) return this.alloc(); const n = this.r.pick(v); this.scopes.at(-1).used.add(n); return n; }
  fun() { const v = this.visible(F); if (!v.length || this.r.chance(0.2)) return this.arrow(0); const n = this.r.pick(v); this.scopes.at(-1).used.add(n); return n; }
  call() { const r = this.r; return `${this.fun()}(${r.pick(["", "", this.value(0), `undefined, ${this.value(0)}`, `${this.value(0)}, ${this.value(0)}`])})`; }
  value(d) {
    const r = this.r;
    if (d <= 0) return r.pick([() => this.alloc(), () => this.val(), () => this.val(), () => (this.self && r.chance(0.3) ? "this" : this.val())])();
    return r.pick([() => this.alloc(), () => this.val(), () => this.val(), () => this.call(), () => this.call(), () => this.make(), () => `(${this.assign()})`, () => `(${this.val()}, ${this.value(d - 1)})`, () => `(${this.arrow(d - 1)})()`, () => (this.self ? `this.${r.pick(V)}` : this.val())])();
  }
  make() { const c = this.classes.length ? this.r.pick(this.classes) : undefined; if (!c) return this.alloc(); const a = this.r.pick(["", this.value(0), `undefined, ${this.value(0)}`]); return this.r.pick([`new ${c}(${a}).${this.r.pick(V)}`, `new ${c}(${a}).m()`, `new ${c}(${a}).h?.()`, `new ${c}(${a}).${this.r.pick(V)}`]); }
  assign() {
    const v = this.visible(V, true); if (!v.length) return this.val();
    const r = this.r, n = r.pick(v), e = () => (r.chance(0.8) ? this.alloc() : this.value(0)); this.scopes.at(-1).used.add(n);
    return r.chance(0.75) ? `${n} = ${e()}` : r.pick([() => `[${n}] = [${e()}]`, () => `({ ${n} } = { ${n}: ${e()} })`, () => `({ ${n} = ${this.value(0)} } = {} as any)`, () => `({ a: ${n} } = { a: ${e()} })`])();
  }
  /** The name in a pattern, and what the pattern takes apart. */
  apart(n, v) { return this.r.pick([() => [`[${n}]`, `[${v}]`], () => [`{ ${n} }`, `{ ${n}: ${v} }`], () => [`{ a: ${n} }`, `{ a: ${v} }`], () => [`{ a: [${n} = ${v}] = [] }`, "{}"], () => [`[${n} = ${v}]`, "[]"]])(); }
  use() { const r = this.r; return r.pick([() => `${this.see(this.value(1))};`, () => `${this.see(this.val())};`, () => `${this.see(this.call())};`, () => `${this.see(this.call())};`, () => `${this.assign()};`])(); }
  /** `(x = ..., y?: any, f = () => x)`; a default may name what comes after it, or what the body declares. */
  parameters(pool, mods = [""]) {
    const r = this.r, names = [];
    for (let i = 0, n = r.below(4); i < n; i++) { const p = r.pick(pool); if (!names.includes(p)) names.push(p); }
    for (const p of names) this.declare(p, "param");
    return names.map((p) => {
      const mod = r.pick(mods);
      const other = r.pick(names), o = V.includes(other) ? other : undefined;
      if (F.includes(p)) return `${mod}${p}: any = ${o && r.chance(0.5) ? r.pick([() => `((): any => (${o} = ${this.alloc()}))`, () => `((): any => ${o})`, () => `((): any => { ${this.see(o)}; ${o} = ${this.alloc()}; ${this.see(o)}; return ${o}; })`])() : r.chance(0.8) ? this.arrow(1) : this.fun()}`;
      if (o && o !== p && r.chance(0.2)) return `${mod}${p}: any = ((): any => ${o})`;
      if (!mod && V.includes(p) && r.chance(0.3)) { const [pattern, from] = this.apart(p, this.value(0)); return `${pattern}: any = ${from}`; }
      return r.chance(0.4) ? `${mod}${p}?: any` : `${mod}${p}: any = ${this.value(1)}`;
    }).join(", ");
  }
  inside(f, self = this.self) { const k = [this.self, this.ctor]; this.self = self; this.ctor = false; this.depth++; this.open(true); try { return f(); } finally { this.close(); this.depth--; [this.self, this.ctor] = k; } }
  arrow(d) {
    const r = this.r;
    if (this.depth > 3) return `((): any => ${this.value(0)})`;
    return this.inside(() => {
      const ps = r.chance(0.35) ? this.parameters([...V, "f"]) : "";
      if (r.chance(0.15)) return `(function ${r.pick(["", "f", "g"])}(${ps}): any { tick(); ${d > 0 ? this.statements(1, 1) : ""} return ${this.noThis(() => this.value(d))}; })`;
      return d > 0 && r.chance(0.4) ? `((${ps}): any => { tick(); ${this.statements(1 + r.below(2), 1)} return ${this.value(0)}; })` : (r.chance(0.5) ? (() => { const v = this.value(0); return `((${ps}): any => { ${this.see(v)}; return ${v}; })`; })() : `((${ps}): any => (${this.value(d)}))`);
    });
  }
  outer(v) { const w = this.value(0); return w === v ? this.alloc() : w; }
  noThis(f) { const k = this.self; this.self = false; try { return f(); } finally { this.self = k; } }
  functionText(n) { return this.noThis(() => this.inside(() => { const ps = this.parameters([...V, ...F]); return `function ${n}(${ps}): any { tick(); ${this.after(ps)} ${this.statements(1 + this.r.below(3), 1)} return ${this.value(1)}; }`; })); }
  /** What the parameters are, and are after the functions among them have run. */
  after(ps) { const vs = [...this.scopes.at(-1).names].filter(([, how]) => how === "param").map(([n]) => n), fs = vs.filter((n) => F.includes(n)), xs = vs.filter((n) => V.includes(n)); return [...xs.map((x) => this.see(x)), ...fs.map((f) => this.see(`${f}()`)), ...(fs.length ? xs.map((x) => this.see(x)) : [])].filter(() => this.r.chance(0.7)).map((s) => `${s};`).join(" "); }
  classText(c, parent) {
    const r = this.r, parts = [];
    const known = this.classes; this.classes = [];
    for (const k of V) if (r.chance(0.35)) parts.push(this.inside(() => `${k}: any${r.chance(0.85) ? ` = ${this.value(1)}` : ""};`, true));
    if (r.chance(0.3)) parts.push(`h: any = ${this.inside(() => this.arrow(1), true)};`);
    if (r.chance(0.65)) parts.push(this.inside(() => {
      this.ctor = true;
      this.self = !parent;
      const ps = this.parameters([...V, "f"], ["", "", "public "]);
      const sup = parent ? `super(${r.pick(["", this.value(0), `${this.value(0)}, ${this.value(0)}`, `undefined, ${this.value(1)}`])}); ` : "";
      this.self = true;
      return `constructor(${ps}) { tick(); ${sup}${this.after(ps)} ${r.chance(0.6) ? `this.${r.pick(V)} = ${this.value(1)};` : ""} ${r.chance(0.7) ? this.statements(1, 1).replace(/\breturn [^;]*;/g, "return;").replace(/\bclass \w+[^]*$/, "") : ""} }`;
    }, true));
    parts.push(this.inside(() => { const ps = r.chance(0.4) ? this.parameters([...V, "f"]) : ""; return `m(${ps}): any { tick(); ${r.chance(0.5) ? this.statements(1, 1) : ""} return ${this.value(1)}; }`; }, true));
    this.classes = known;
    return `class ${c}${parent ? ` extends ${parent}` : ""} { ${parts.join(" ")} }`;
  }
  statements(n, d) { return Array.from({ length: n }, () => this.statement(d)).join(" "); }
  block(d) { this.open(false); try { return `{ ${this.statements(1 + this.r.below(3), d)} }`; } finally { this.close(); } }
  statement(d) {
    const r = this.r;
    if (d <= 0 || --this.budget < 0) return this.use();
    const e = d - 1;
    return r.pick([
      () => this.use(), () => this.use(), () => this.use(),
      () => { const k = r.pick(["let", "const"]), n = this.free(V, k); if (!n) return this.use(); const v = this.value(1); if (r.chance(0.3)) { const [p, from] = this.apart(n, v); this.declare(n, k); return `${k} ${p}: any = ${from};`; } this.declare(n, k); return `${k} ${n}: any = ${v};`; },
      () => { const n = this.freeVar(V); if (!n) return this.use(); const s = `var ${n}: any${r.chance(0.8) ? ` = ${this.value(1)}` : ""};`; for (let i = this.scopes.length - 1; i >= 0; i--) if (this.scopes[i].fn) { if (!this.scopes[i].names.has(n)) this.scopes[i].names.set(n, "var"); break; } return s; },
      () => { const n = this.free(F, "let"); if (!n) return this.use(); const a = this.arrow(1); this.declare(n, "let"); return `let ${n}: any = ${a};`; },
      () => { if (this.depth > 2) return this.use(); const n = this.free(F, "function"); if (!n) return this.use(); this.declare(n, "function"); const early = r.chance(0.5) ? `${this.see(`${n}()`)}; ` : ""; return `${early}${this.functionText(n)}${r.chance(0.5) ? ` ${this.see(`${n}(${this.value(0)})`)};` : ""}`; },
      () => {
        if (this.depth > 1 || this.ctor) return this.use();
        const c = this.name("C"), p = this.classes.length && r.chance(0.5) ? r.pick(this.classes) : undefined, t = this.classText(c, p);
        this.classes = [...this.classes, c];
        return `${t} ${this.see(this.make())}; ${this.see(this.make())};`;
      },
      () => `${this.block(e)} ${this.use()}`,
      () => { this.open(false); const v = r.pick(V), k = r.pick(["let", "const", "var"]); this.declare(v, k === "var" ? "param" : k); const b = this.statements(1 + r.below(2), e); this.close(); const x = this.outer(v), y = this.outer(v), p = r.pick([[`[, ${v}]`, `[[0, ${x}], [1, ${y}]]`], [`{ ${v} }`, `[{ ${v}: ${x} }, { ${v}: ${y} }]`]]); return k === "var" ? `((): any => { for (var ${p[0]} of ${p[1]} as any) { tick(); ${this.seeAs(v)} ${b} } })(); ${this.use()}` : `for (${k} ${p[0]} of ${p[1]} as any) { tick(); ${this.seeAs(v)} ${b} } ${this.use()}`; },
      () => { this.open(false); const v = r.pick(V); this.declare(v, "param"); const b = this.statements(1 + r.below(2), e); this.close(); return `try { throw { ${v}: ${this.value(0)} }; } catch ({ ${v} }: any) { ${this.seeAs(v)} ${b} } ${this.use()}`; },
      () => { this.open(false); const v = r.pick(V); this.declare(v, "param"); const b = this.statements(1 + r.below(2), e); this.close(); return `try { throw ${this.value(0)}; } catch (${v}: any) { ${this.seeAs(v)} ${b} } ${this.use()}`; },
      () => { this.open(false); const v = r.pick(V), k = r.pick(["let", "const"]); const xs = `[${this.outer(v)}, ${this.outer(v)}]`; this.declare(v, k); const b = this.statements(1 + r.below(2), e); this.close(); return `for (${k} ${v} of ${xs}) { tick(); ${this.seeAs(v)} ${b} } ${this.use()}`; },
      () => { this.open(false); const v = r.pick(V), init = this.outer(v); this.declare(v, "let"); const fs = r.chance(0.5), step = r.chance(0.6) ? `${v} = ${this.alloc()}, i++` : "i++", b = this.statements(1 + r.below(2), e); const t = `${fs ? "const ks: any[] = []; " : ""}for (let ${v}: any = ${init}, i = 0; i < 2; ${step}) { tick(); ${fs ? `ks.push((): any => ${v}); ` : ""}${b} }${fs ? ` ${this.see("ks[0]!()")}; ${this.see("ks[1]!()")};` : ""}`; this.close(); return fs ? `{ ${t} }` : t; },
      () => { this.open(false); const cs = ["case 1:", "case 0:", "default:"].sort(() => r.next() - 0.5).map((c) => `${c} ${this.statements(1 + r.below(2), e)} ${r.chance(0.4) ? "break;" : ""}`).join(" "); this.close(); return `switch (n) { ${cs} } ${this.use()}`; },
      () => `if (${this.val()} instanceof ${r.pick(["A", "B"])}) ${this.block(e)}${r.chance(0.5) ? ` else ${this.block(e)}` : ""} ${this.use()}`,
      () => (this.depth === 0 && r.chance(0.9) ? this.use() : undefined) ?? `if (!(${this.val()} instanceof ${r.pick(["A", "B"])})) { ${this.use()} ${this.ctor ? "return;" : `return ${this.value(0)};`} } ${this.use()}`,
    ])();
  }
  seeAs(v) { return `${this.see(v)};`; }
}
