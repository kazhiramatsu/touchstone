// Small programs about namespaces and enums: what one exports is a property of its object, by whatever name and from
// wherever it is read, stored or called. Every value made is of its own class.
export class Maker {
  constructor(r) { this.r = r; }
  snippet(i) {
    const r = this.r;
    this.i = i; this.ks = 0; this.id ??= 0; this.ids = new Set(); this.budget = 14 + r.below(14); this.deep = 0; this.at = []; this.out = new Set(); this.known = [];
    this.vars = ["x", "y"].map((n) => n + i); this.funs = [`f${i}`, `g${i}`]; this.spaces = [`N${i}`]; this.enums = [`E${i}`];
    // (what the name is before the first namespace of it)
    const N = this.spaces[0], first = r.pick([() => "", () => "", () => `function ${N}(): any { return ${this.alloc()}; }`, () => `class ${N} { static own: any = ${this.alloc()}; }`, () => this.enumeration(N)])();
    const parts = Array.from({ length: 1 + r.below(3) }, () => `${this.space(N, 2)} ${this.use()}`), late = r.chance(0.3) ? `function late${i}(): any { ${this.use()} } late${i}();` : "";
    const body = `${late} ${first} ${this.enumeration(this.enums[0])} ${parts.join(" ")} ${this.use()} ${this.use()}`;
    const end = `function s${i}(n: number): any { tick(); ${this.use()} ${this.use()} }`;
    const text = `${Array.from({ length: this.ks }, (_, k) => `class K${i}_${k} extends ${r.pick(["A", "B"])} { } `).join("")}\n${body}\n${end}`;
    return { text, call: `s${i}(1)`, ids: this.ids };
  }
  alloc() { return `new K${this.i}_${this.ks++}()`; }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  /** An exported thing: by its bare name within the namespace, or as a property. */
  path() { const r = this.r, N = r.pick(this.spaces.concat(this.enums)); return r.pick([`(${N} as any)`, `(${N} as any)`, `(${N} as any)?.M${this.i}`]); }
  read(ns) { const r = this.r, n = r.pick(ns); return this.known.some((s) => s.has(n)) && r.chance(0.65) ? n : r.chance(0.2) ? `${this.path()}?.["${n}"]` : `${this.path()}?.${n}`; }
  value() {
    const r = this.r;
    return r.pick([() => this.alloc(), () => this.alloc(), () => this.read(this.vars), () => this.read(this.vars), () => `${this.read(this.funs)}${r.pick(["", "?."])}()`, () => this.tagged(), () => this.read(this.funs), () => `${this.path()}`, () => `(${this.read(this.enums)} as any)?.a${this.ms}`,
      () => `(${this.path()} as any)?.[${r.pick([0, 1, `"a${this.ms}"`, `"b${this.ms}"`])}]`, () => (this.deep ? `(${this.store()})` : this.alloc())])();
  }
  /** (A tag is called as a function is, and gets one array for its place.) */
  tagged() { const n = this.r.pick(this.funs), f = this.known.some((s) => s.has(n)) && this.r.chance(0.7) ? n : `(${this.spaces[0]} as any).${n}`; return `${f}\`a${this.r.chance(0.5) ? "" : `\${${this.alloc()}}b`}\``; }
  store() {
    const r = this.r, n = r.pick(this.vars), t = this.known.some((s) => s.get(n) === "let") && r.chance(0.6) ? n : `(${this.spaces[0]} as any).${n}`;
    return r.pick([() => `${t} = ${this.value()}`, () => `${t} ??= ${this.alloc()}`, () => `[${t}] = [${this.value()}]`, () => `({ q: ${t} } = { q: ${this.value()} } as any)`, () => `(${this.path()} ?? {}).b = ${this.alloc()}`])();
  }
  use() {
    const r = this.r;
    return `try { ${r.pick([() => `${this.see(this.value())};`, () => `${this.see(this.value())};`, () => `${this.see(this.value())};`, () => `(${this.store()});`, () => `for (const k of Object.keys(${this.path()} ?? {})) ${this.see(`${this.path()}?.[k]`)};`,
      () => `{ const v: any = ${this.value()}; if (v instanceof A) ${this.see("v")}; else ${this.see("v")}; }`])()} } catch { }`;
  }
  enumeration(n) { const r = this.r, c = this.ms = (this.ms ?? 0) + 1, worked = () => (r.chance(0.3) ? ` = (${this.see(this.value())}, 3) as any` : r.chance(0.2) ? " = \"t\"" : ""); return `enum ${n} { a${c}${worked()}, b${c} = ${r.pick(["1", "\"b\"", `a${c}`])} }`; }
  fun(n) { this.deep++; try { return `function ${n}(this: any, s?: any, v?: any): any { if (--fuel < 0) return; ${this.r.chance(0.3) ? `${this.see("v")}; ${this.see("s?.raw")}; ${this.see("s?.[0]")};` : ""} ${this.use()} ${this.r.chance(0.3) ? this.see("this") + ";" : ""} return ${this.value()}; }`; } finally { this.deep--; } }
  space(N, d) {
    this.at.push(N);
    // (what an earlier declaration of the namespace exports has a name here too, but one that Node knows nothing of)
    const r = this.r, at = this.at.join("."), all = this.exports ??= new Map(), key = `${this.i} ${at}`, out = all.get(key) ?? all.set(key, new Map()).get(key), own = new Map(), parts = [];
    this.known.push(own);
    const fresh = (n, how = "let") => { if (own.has(n) || out.has(n)) return false; own.set(n, how); if (this.r.chance(0.8) || how === "class") { out.set(n, how); return "export "; } return ""; };
    const variable = (n, v) => { const e = fresh(n); return e === false ? this.use() : `${e}let ${n}: any${v};`; };
    for (let k = 2 + r.below(4); k > 0 && this.budget-- > 0; k--) parts.push(r.pick([
      () => variable(r.pick(this.vars), r.chance(0.8) ? ` = ${this.value()}` : ""),
      () => variable(r.pick(this.vars), ` = ${this.value()}`),
      () => { const n = r.pick(this.funs), e = fresh(n, "function"); return e === false ? this.use() : `${e}${this.fun(n)}`; },
      () => variable(r.pick(this.funs), ` = ${this.fun("")}`),
      () => { const n = `F${this.i}`, e = fresh(n, "class"); return e === false ? this.use() : `${e}${this.enumeration(n)}`; },
      () => { const n = `C${this.i}`, e = fresh(n, "class"); return e === false ? this.use() : `${e}class ${n} { static own: any = ${this.value()}; at: any = ${this.value()}; } ${this.see(`new ${n}().at`)}; ${this.see(`(${this.spaces[0]} as any).${n}?.own`)};`; },
      () => (d > 1 ? `export ${this.space(`M${this.i}`, d - 1)}` : this.use()),
      () => { const n = r.pick(this.vars); return `{ let ${n}: any = ${this.alloc()}; ${this.see(n)}; } ${this.see(this.read([n]))};`; },
      () => this.use(), () => this.use(),
    ])());
    const last = this.use();
    this.at.pop(); this.known.length--;
    return `namespace ${N} { ${parts.join(" ")} ${last} }`;
  }
}
