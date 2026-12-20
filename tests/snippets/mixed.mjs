// Accessors, iterators, spreads, statics, private names and patterns, one inside of the other.
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  snippet(i) {
    const r = this.r;
    this.i = i; this.ids = new Set(); this.n = 0; this.k = 0; this.marks = []; this.cs = []; this.os = []; this.as = []; this.vs = []; this.ms = []; this.inClass = 0;
    const out = [], tops = [], local = r.chance(0.4);
    const classes = []; for (let k = 0, n = 1 + r.below(4); k < n; k++) classes.push(this.classText(`C${i}_${k}`));
    if (local) out.push(...classes); else tops.push(...classes);
    out.push(`let cnt = 0;`, `let v0: any = ${this.mark()}, v1: any = undefined;`); this.vs.push("v0", "v1");
    out.push(`let o0: any = ${this.object(1)}, o1: any = ${this.make()};`); this.os.push("o0", "o1");
    out.push(`let a0: any = [${this.mark()}, ${this.mark()}], a1: any = ${this.iterable(1)};`); this.as.push("a0", "a1");
    for (let k = 0, n = 5 + r.below(8); k < n; k++) out.push(this.attempt(this.statement(2)));
    for (const v of [...this.vs]) out.push(`${this.see(v)};`);
    for (const o of this.os) out.push(`try { ${this.see(`${o}.k`)}; ${this.see(`${o}.g`)}; ${this.see(`${o}.h`)}; } catch { }`);
    for (const a of this.as) out.push(`try { for (const x of ${a}) { ${this.see("x")}; tick(); } } catch { }`);
    const marks = this.marks.map((m) => `class ${m} { }`).join(" ");
    const text = `${marks} ${tops.join(" ")}\nfunction s${i}(n: number): any { tick(); ${out.join(" ")} }`;
    return { text, call: `s${i}(1)`, ids: this.ids };
  }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  attempt(s) { return `try { ${s} } catch { }`; }
  mark() { const m = `K${this.i}_${this.k++}`; this.marks.push(m); return `new ${m}()`; }
  name() { return this.r.pick(["k", "k", "g", "g", "h"]); }
  args(d) { const r = this.r, n = r.below(4), out = []; for (let i = 0; i < n; i++) out.push(r.chance(0.35) ? `...${this.iterable(d - 1)}` : this.value(d - 1)); return out.join(", "); }
  /** Something to iterate over. */
  iterable(d) {
    const r = this.r;
    if (d <= 0) return r.pick([() => `[${this.value(0)}]`, () => `[${this.value(0)}, ${this.value(0)}]`, () => (this.as.length ? r.pick(this.as) : "[]"), () => "\"xy\"", () => "[]", () => `[, ${this.value(0)}]`])();
    return r.pick([
      () => `[${this.value(d - 1)}, ...${this.iterable(d - 1)}]`, () => `[...${this.iterable(d - 1)}, ${this.value(d - 1)}]`, () => `[...${this.iterable(d - 1)}]`,
      () => `new Set(${this.iterable(d - 1)})`, () => `new Map([[${this.value(0)}, ${this.value(0)}], [${this.value(0)}, ${this.value(0)}]] as any)`,
      () => `new Map([[${this.value(0)}, ${this.value(0)}]] as any).${r.pick(["keys()", "values()", "entries()"])}`,
      () => `${this.iterable(0)}`,
      () => `({ left: ${1 + r.below(2)}, [Symbol.iterator](): any { return this; }, next(): any { tick(); return ${this.result(`this.left-- <= 0`)}; }${r.chance(0.4) ? `, return(): any { ${this.see("this")}; ${this.side()} return {}; }` : ""} } as any)`,
      () => `({ [Symbol.iterator](): any { let left = ${1 + r.below(2)}; ${this.side()} return { next: (): any => { tick(); return ${this.result("left-- <= 0")}; } }; } } as any)`,
      () => `({ [Symbol.iterator]: (): any => ${this.iterable(d - 1).replace(/^"xy"$/, "[]")}[Symbol.iterator]?.() } as any)`,
      () => `((...ys: any[]): any => ys)(${this.args(d)})`,
      () => `new (class { #xs: any = ${this.iterable(0)}; [Symbol.iterator](): any { return [...this.#xs][${r.pick(["\"values\"", "Symbol.iterator"])}](); } })()`,
      () => `${this.arr(d - 1)}.${r.pick([`map((x: any): any => { ${this.see("x")}; return ${r.pick(["x", "[x]", this.value(0)])}; })`, `filter((x: any): any => { ${this.see("x")}; return true; })`, `concat(${this.value(0)})`, `concat([${this.value(0)}])`, "slice()", "slice(1)", "values()", "entries()", "reverse()"])}`,
    ])();
  }
  /** An array for certain. */
  arr(d) { const r = this.r; return d <= 0 || r.chance(0.5) ? `[${this.value(0)}, ${this.value(0)}]` : `[...${this.iterable(d - 1)}]`; }
  result(done) {
    const r = this.r;
    return r.pick([() => `{ value: ${this.value(0)}, done: ${done} }`, () => `{ get value(): any { ${this.side()} ${this.see("this")}; return ${this.value(0)}; }, done: ${done} }`, () => `new (class { value: any = ${this.value(0)}; done: any = cnt++ % 3 === 2; })()`, () => `{ ...{ value: ${this.value(0)} }, done: ${done} }`,
      () => `{ value: ${this.value(0)}, get done(): any { ${this.side()} ${this.see("this")}; return ${done}; } }`])();
  }
  /** Something that happens on the side. */
  side() { const r = this.r; return this.vs.length && r.chance(0.5) ? `${r.pick(this.vs)} = ${this.mark()};` : this.os.length && r.chance(0.4) ? `${r.pick(this.os)}.${this.name()} = ${this.mark()};` : ""; }
  accessor(d) {
    const r = this.r, k = r.pick(["g", "g", "h"]), own = r.pick(["k", "p"]);
    const get = `get ${k}(): any { ${this.side()} ${r.chance(0.4) ? `${this.see("this")};` : ""} return ${r.pick([`this.${own}`, this.value(0), `this.${own} ?? ${this.value(0)}`])}; }`;
    const set = `set ${k}(x: any) { ${this.see("x")}; ${this.side()} this.${own} = ${r.pick(["x", "x", `[x]`, this.value(0)])}; }`;
    return r.pick([[get], [set], [get, set], [get, set], [set, get]]);
  }
  object(d) {
    const r = this.r, parts = [], used = new Set();
    const named = (x) => x.filter((y) => { const m = /^(?:(get|set) )?\[?"?(\w+)"?\]?/.exec(y), k = y.startsWith("...") ? undefined : m[2]; if (k === undefined) return true; const key = m[1] ? `${m[1]} ${k}` : k; if (used.has(k) || used.has(key) || (!m[1] && (used.has(`get ${k}`) || used.has(`set ${k}`)))) return false; used.add(key); return true; });
    for (let i = 0, n = 1 + r.below(4); i < n; i++) parts.push(...named(r.pick([
      () => [`k: ${this.value(d - 1)}`], () => [`${this.name()}: ${this.value(d - 1)}`], () => this.accessor(d), () => this.accessor(d),
      () => [`...${r.chance(0.6) ? this.obj(d - 1) : this.value(d - 1)}`], () => [`m(...ys: any[]): any { ${this.see("this")}; ${this.see("ys[0]")}; return ${r.pick(["ys[0]", "this", "ys[1]", "ys", "this.k", "this.g"])}; }`],
      () => [`m: (x: any, ...ys: any[]): any => { ${this.see("x")}; ${this.see("ys[0]")}; return ${r.pick(["ys[0]", "x", "ys"])}; }`], () => [`${r.pick(["0", "1", "\"k\"", "[\"g\"]"])}: ${this.value(d - 1)}`], () => [`toString(): any { ${this.see("this")}; ${this.side()} return "t"; }`],
    ])()));
    return `({ ${parts.join(", ")} } as any)`;
  }
  /** An object that has no array's, function's or primitive's nature. */
  obj(d) { const r = this.r; return d <= 0 ? (this.os.length && r.chance(0.7) ? r.pick(this.os) : this.cs.length ? this.make() : `({ k: ${this.value(0)} } as any)`) : r.pick([() => this.object(d), () => this.make(d), () => this.obj(0), () => (this.cs.length ? `(${r.pick(this.cs)} as any)` : this.obj(0))])(); }
  make(d = 0) { const r = this.r; return this.cs.length ? `(new ${r.pick(this.cs)}(${this.args(d)}) as any)` : `({ k: ${this.value(0)} } as any)`; }
  value(d) {
    const r = this.r;
    if (d <= 0) return r.pick([() => this.mark(), () => (this.vs.length ? r.pick(this.vs) : this.mark()), () => this.mark(), () => (this.os.length ? `${r.pick(this.os)}.${this.name()}` : this.mark()), () => (this.os.length ? r.pick(this.os) : "undefined")])();
    return r.pick([
      () => this.value(0), () => `${this.obj(d - 1)}.${this.name()}`, () => `${this.obj(d - 1)}.m?.(${this.args(d)})`, () => `${this.obj(d - 1)}["${this.name()}"]`, () => `${this.arr(d)}[${r.below(3)}]`,
      () => `((x: any${r.chance(0.5) ? ` = ${this.value(0)}` : ""}, ...ys: any[]): any => { ${this.see("x")}; ${this.see("ys[0]")}; return ${r.pick(["x", "ys[0]", "ys[1]", "ys", "[x, ...ys]"])}; })(${this.args(d)})`,
      () => `((x: any, y: any${r.chance(0.5) ? ` = ${this.value(0)}` : ""}, z?: any): any => { ${this.see("x")}; ${this.see("y")}; ${this.see("z")}; return ${r.pick(["x", "y", "z", "[x, y, z]"])}; })(${this.args(d)})`,
      () => this.object(d), () => this.arr(d), () => this.make(d), () => `(${this.value(d - 1)} ?? ${this.value(d - 1)})`,
      () => `(${this.cs.length ? r.pick(this.cs) : "Object.is"} as any).${r.pick(["s", "of?.(" + this.args(d) + ")", "t", "g", "k"])}`,
      () => `new Map(${this.iterable(d - 1)}${r.chance(0.5) ? ".map?.((x: any): any => [1, x])" : ""} as any).get(1)`,
      () => `[...new Set(${this.iterable(d - 1)})][${r.below(2)}]`, () => `\`\${${r.chance(0.7) ? this.obj(d - 1) : this.value(d - 1)}}\``,
      () => `${this.arr(d)}.${r.pick([`find((x: any): any => { ${this.see("x")}; return x; })`, `reduce((x: any, y: any): any => { ${this.see("x")}; ${this.see("y")}; return ${r.pick(["x", "y"])}; }${r.chance(0.5) ? `, ${this.value(0)}` : ""})`, "pop()", "shift()", "at(0)", `splice(0, 1, ...${this.iterable(0)})[0]`])}`,
    ])();
  }
  test(x) {
    const r = this.r;
    return r.pick([() => `${x}?.k === ${this.value(0)}`, () => `${x} instanceof ${this.cs.length && r.chance(0.7) ? r.pick(this.cs) : "Map"}`, () => `"${this.name()}" in (${x} as any)`, () => `"${r.pick(["m", "toString", "p", "0"])}" in (${x} as any)`, () => `!(${this.test(x)})`, () => `typeof ${x} === "${r.pick(["object", "function", "undefined", "string"])}"`, () => `Array.isArray(${x})`, () => `(${this.test(x)} && ${this.test(x)})`, () => `(${this.test(x)} || ${this.test(x)})`, () => `${x}.k === ${this.value(0)}`, () => `${x}.g === ${this.value(0)}`])();
  }
  target(d) { const r = this.r; return r.pick([() => r.pick(this.vs), () => `${r.pick(this.os)}.${this.name()}`, () => `${this.obj(d)}.${this.name()}`, () => `${r.pick(this.os)}["${this.name()}"]`])(); }
  initial() { return this.r.chance(0.3) ? ` = ${this.value(0)}` : ""; }
  statement(d) {
    const r = this.r, v = r.pick(this.vs), o = r.pick(this.os);
    return r.pick([
      () => `${v} = ${this.value(d)}; ${this.see(v)};`, () => `${o} = ${this.obj(d)};`, () => `${r.pick(this.as)} = ${this.iterable(d)};`, () => `${this.see(this.value(d))};`, () => `${this.see(this.value(d))};`,
      () => `${this.target(d)} = ${this.value(d)}; ${this.see(`${o}.${this.name()}`)};`, () => `${o}.${this.name()} ${r.pick(["??=", "||=", "&&="])} ${this.value(d)}; ${this.see(`${o}.${this.name()}`)};`, () => `${o}.${this.name()} += 1;`, () => `${o}.${this.name()}++;`,
      () => `[${this.target(0)}${this.initial()}, ${r.chance(0.3) ? "" : `${this.target(0)}${this.initial()}`}${r.chance(0.4) ? `, ...${this.target(0)}` : ""}] = ${this.iterable(d)}; ${this.see(v)}; ${this.see(`${o}.k`)};`,
      () => `({ k: ${this.target(0)}${this.initial()}, g: ${this.target(0)}${r.chance(0.5) ? `, ...${this.target(0)}` : ""} } = ${this.obj(d)}); ${this.see(v)}; ${this.see(`${o}.k`)};`,
      () => `for (${this.target(0)} of ${this.iterable(d)}) { tick(); ${this.see(v)}; ${r.chance(0.3) ? "break;" : ""} }`,
      () => { const [x, y, z] = [0, 1, 2].map((j) => `x${this.n++}`); return `const [${x}${this.initial()}, ${y}, ...${z}]: any = ${this.iterable(d)}; ${this.see(x)}; ${this.see(y)}; ${this.see(`${z}[0]`)};`; },
      () => { const [x, y, z] = [0, 1, 2].map((j) => `x${this.n++}`); return `const { k: ${x}${this.initial()}, g: ${y}, ...${z} }: any = ${this.obj(d)}; ${this.see(x)}; ${this.see(y)}; ${this.see(`${z}.h`)}; ${this.see(`${z}.g`)};`; },
      () => { const [x, y] = [0, 1].map((j) => `x${this.n++}`); return `for (const ${r.pick([x, `[${x}, ${y}]`, `{ k: ${x}, ...${y} }`])} of ${this.iterable(d)} as any) { tick(); ${this.see(x)}; ${r.chance(0.2) ? "break;" : ""} }`; },
      () => `if (${this.test(v)}) { ${this.see(v)}; ${d > 0 ? this.statement(d - 1) : ""} } else { ${this.see(v)}; ${d > 0 ? this.statement(d - 1) : ""} }`, () => `for (const x of [${this.value(d)}, ${this.value(d - 1)}, ${this.obj(1)}]) { if (${this.test("x")}) { ${this.see("x")}; } else { ${this.see("x")}; } }`,
      () => `const f${this.n} = (x: any, ...ys: any[]): any => { ${this.see("x")}; if (${this.test("x")}) { ${this.see("x")}; return [x, ...ys]; } ${this.see("x")}; return ys; }; ${this.see(`f${this.n}(${this.args(d)})[0]`)}; ${this.see(`f${this.n++}(${this.args(d)})[1]`)};`,
      () => (this.cs.length ? `(${r.pick(this.cs)} as any).${r.pick(["s", "g", "t"])} = ${this.value(d)};` : ""), () => `try { throw ${r.pick([this.mark(), this.make(0)])}; } catch (e) { ${this.see("e")}; ${v} = e; }`,
      () => { const c = `L${this.n++}`, cs = this.cs; this.cs = [...cs]; const t = this.classText(c); const s = `${t} ${this.see(`new ${c}(${this.args(1)})`)}; ${this.see(`(new ${c}(${this.args(1)}) as any).${this.name()}`)}; ${o} = new ${c}();`; this.cs = cs; return s; },
      () => `switch (${v}) { case ${this.value(0)}: ${this.see(v)}; break; default: ${this.see(v)}; }`,
      () => `${this.see(`\`\${${this.obj(1)}}\``)}; ${this.see(v)};`,
    ])();
  }
  classText(name) {
    const r = this.r, parts = [], parent = this.cs.length && r.chance(0.6) ? r.pick(this.cs) : r.chance(0.12) ? r.pick(["Map<any, any>", "Set<any>"]) : undefined, lib = parent && /^(Map|Set)</.test(parent), used = new Set();
    const once = (k, text) => { if (!used.has(k)) { used.add(k); parts.push(text()); } };
    const [vs, os, as] = [this.vs, this.os, this.as]; if (!name.startsWith("L")) { this.vs = []; this.os = []; this.as = []; }
    const V = () => r.pick([() => this.mark(), () => this.mark(), () => "this", () => "this.k", () => "this.#q", () => this.value(0)])().replace("this.#q", used.has("#q") ? "this.#q" : "this.k");
    if (r.chance(0.4)) once("#q", () => `#q: any = ${this.mark()};`);
    for (let j = 0, n = 2 + r.below(5); j < n; j++) r.pick([
      () => once("k", () => `k: any = ${V()};`), () => once("k", () => "k: any;"), () => once("g", () => { const a = this.accessor(1).map((x) => x.replace(/^(get|set) h/, "$1 g")); return a.join(" "); }), () => once("h", () => this.accessor(1).map((x) => x.replace(/^(get|set) g/, "$1 h")).join(" ")),
      () => once("g", () => `g: any = ${V()};`), () => once("m", () => `m(x?: any, ...ys: any[]): any { ${this.see("this")}; ${this.see("x")}; return ${r.pick(["x", "ys[0]", "ys", "this.g", V(), ...(parent && !lib ? ["super.m?.(x, ...ys)", "super.g", "super.m?.(...ys)"] : [])])}; }`),
      () => once("s", () => `static s: any = ${r.pick([this.mark(), "this", "new this()", "(this as any).t"])};`), () => once("t", () => `static t: any = ${this.mark()};`), () => once("of", () => `static of(...xs: any[]): any { ${this.see("xs[0]")}; return ${r.pick(["xs[0]", "new this(...xs)", "this", "(this as any).s", "this.one(...xs)"])}; } static one(x?: any): any { ${this.see("x")}; return x; }`),
      () => once("sg", () => `static get g(): any { ${this.see("this")}; return ${r.pick([this.mark(), "(this as any).t", "this"])}; } static set g(x: any) { ${this.see("x")}; (this as any).t = x; }`), () => once("block", () => `static { const it: any = this; ${this.see("it.s")}; it.t = ${this.mark()}; }`),
      () => once("toString", () => `toString(): any { ${this.see("this")}; return "c"; }`), () => once("iter", () => (lib ? "" : `[Symbol.iterator](): any { ${this.see("this")}; return ${this.arr(1)}.values(); }`)),
      () => once("priv", () => `#pm(...xs: any[]): any { ${this.see("xs[0]")}; return xs[0]; } get #pa(): any { return this.k; } set #pa(x: any) { this.k = x; } n(x?: any): any { this.#pa = x; ${this.see("this.#pa")}; return this.#pm(...[x, this.#pa]); }`),
      () => once("h", () => `h: any = ((...xs: any[]): any => ${r.pick(["xs[0]", "this", "[...xs]"])})(${this.args(1)});`),
    ])();
    if (r.chance(0.5)) {
      const ps = r.pick(["x?: any, ...ys: any[]", "...ys: any[]", "x?: any, y?: any", `x: any = ${this.mark()}`]), xs = ps.includes("...ys") ? ["...ys"] : [], x = /^x/.test(ps) ? "x" : "ys[0]";
      parts.push(`constructor(${ps}) { ${parent ? `super(${lib ? r.pick(["", `[[${this.mark()}, ${this.mark()}]]`]) : r.pick([x, [x, ...xs].join(", "), ...xs, "", `...[${x}]`])});` : ""} ${this.see(x)}; ${r.pick([`this.k = ${x};`, `(this as any).g = ${x};`, `${this.see("this.k")};`, `[(this as any).g, (this as any).h] = [${x}, this];`, ""])} }`);
    }
    this.vs = vs; this.os = os; this.as = as;
    this.cs.push(name);
    return `class ${name}${parent ? ` extends ${parent}` : ""} { ${parts.join(" ")} }`;
  }
}
