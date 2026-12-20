// Classes made anew by every call, private names between evaluations, what extends the library's collections, iterators
// with methods of their own, exceptions out of accessors and iterators.
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  snippet(i) {
    const r = this.r;
    this.i = i; this.ids = new Set(); this.n = 0; this.k = 0; this.marks = [];
    const out = [], tops = [];
    const base = r.chance(0.5) ? `class R${i} { ${this.body(false)} }` : `class R${i} extends ${r.pick(["Map<any, any>", "Set<any>", "Map<any, any>"])} { ${this.body("lib")} }`;
    (r.chance(0.5) ? tops : out).push(base);
    out.push(`const mk = (a: any, b?: any): any => { tick(); ${r.chance(0.4) ? `${this.see("a")};` : ""} ${r.pick([`class N extends R${i} { ${this.body(`R${i}`)} } ${this.see("N.of?.(a)")}; return N;`, `return class Q extends R${i} { ${this.body(`R${i}`)} };`, `class N { ${this.body(false)} } return ${r.pick(["N", "class Q extends N { f: any = b; }"])};`, `const N: any = class M extends (R${i}) { ${this.body(`R${i}`)} static me(): any { return M; } }; return N;`])} };`);
    out.push(`const c0: any = mk(${this.mark()}, ${this.mark()}), c1: any = mk(${this.mark()}), c2: any = R${i};`);
    const A = () => r.pick([this.mark(), `[[${this.mark()}, ${this.mark()}]]`, `[${this.mark()}]`, "", `...[${this.mark()}, ${this.mark()}]`, `${this.mark()}, ${this.mark()}`]);
    this.cls = ["c0", "c1", "c2"];
    for (let j = 0; j < 3; j++) out.push(`let i${j}: any; try { i${j} = new c${j}(${A()}); } catch { i${j} = undefined; }`);
    this.vars = ["i0", "i1", "i2"];
    out.push(`let v: any = ${this.mark()}, w: any;`);
    for (let k = 0, n = 6 + r.below(8); k < n; k++) out.push(`try { ${this.statement(2)} } catch { }`);
    for (const x of ["v", "w", "i0", "i1", "i2"]) out.push(`${this.see(x)};`);
    const marks = this.marks.map((m) => `class ${m} { }`).join(" ");
    return { text: `${marks} ${tops.join(" ")}\nfunction s${i}(n: number): any { tick(); ${out.join(" ")} }`, call: `s${i}(1)`, ids: this.ids };
  }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  mark() { const m = `K${this.i}_${this.k++}`; this.marks.push(m); return `new ${m}()`; }
  body(parent) {
    const r = this.r, parts = [], lib = parent === "lib", inner = parent !== false && !lib, has = new Set();
    const V = () => r.pick([() => this.mark(), () => this.mark(), () => "this", () => "this.x", () => (inner ? r.pick(["a", "b", "a"]) : this.mark())])();
    const add = (k, f) => { if (!has.has(k)) { has.add(k); parts.push(f()); } };
    for (let j = 0, n = 3 + r.below(6); j < n; j++) r.pick([
      () => add("#x", () => `#x: any = ${V()}; px(o: this = this): any { return #x in o ? [o.#x, ${this.see("o")}][0] : [${this.see("o")}, o][1]; } sx(o: this, v: any): void { o.#x = v; ${this.see("this.#x")}; }`),
      () => add("#s", () => `static #s: any = ${V()}; static ps(o: any = this): any { if (#s in o) { ${this.see("o.#s")}; return o.#s; } ${this.see("o")}; }`),
      () => add("#m", () => `#m(x?: any, ...ys: any[]): any { ${this.see("this")}; ${this.see("x")}; return ${r.pick(["x", "this", "ys[0]"])}; } pm(o: this, ...xs: any[]): any { return o.#m(...xs); } hm(o: any): any { if (#m in o) { ${this.see("o")}; return o; } ${this.see("o")}; }`),
      () => add("#g", () => `get #g(): any { return ${r.pick(["this.x", V()])}; } set #g(v: any) { this.x = v; ${this.see("v")}; } pg(o: this, v?: any): any { if (v) o.#g = v; return o.#g; } hg(o: any): any { if (!(#g in o)) { ${this.see("o")}; return o; } ${this.see("o")}; }`),
      () => add("x", () => `x: any = ${V()};`), () => add("x", () => "x: any;"),
      () => add("y", () => `get y(): any { ${this.see("this")}; return ${r.pick(["this.x", V(), ...(inner ? ["super.y"] : [])])}; } set y(v: any) { ${this.see("v")}; this.x = v; }`),
      () => add("y", () => `set y(v: any) { ${this.see("v")}; this.z = v; } z: any;`), () => add("y", () => `y: any = ${V()};`),
      () => add("m", () => `m(...xs: any[]): any { ${this.see("this")}; ${this.see("xs[0]")}; return ${r.pick(["xs[0]", "xs", "this.x", V(), ...(inner ? ["super.m?.(...xs)", "super.m?.(xs[1], ...xs)"] : [])])}; }`),
      () => add("of", () => `static of(...xs: any[]): any { ${this.see("this")}; ${this.see("xs[0]")}; return ${r.pick(["xs[0]", "this", "this.st", "new this(...xs)", ...(inner ? ["super.of?.(...xs)", "super.st"] : [])])}; }`),
      () => add("st", () => `static st: any = ${V()};`), () => add("sb", () => `static { ${this.see("this")}; const q: any = this; q.sq = ${V()}; ${this.see("q.st")}; }`),
      () => add("say", () => `say(f: any): any { return f.call ? (() => this)() : this; }`),
      ...(lib ? [
        () => add("get", () => `get(k: any): any { ${this.see("k")}; const v: any = super.get?.(k); ${this.see("v")}; return ${r.pick(["v", "[v][0]", this.mark()])}; }`), () => add("set", () => `set(k: any, v: any): any { ${this.see("this")}; ${this.see("v")}; return super.set?.(${r.pick(["k, v", "v, k", "k, [v]", `k, ${this.mark()}`])}) ?? this; }`),
        () => add("add", () => `add(v: any): any { ${this.see("v")}; return super.add?.(${r.pick(["v", "[v]", this.mark()])}) ?? this; }`), () => add("it", () => `[Symbol.iterator](): any { ${this.see("this")}; return ${r.pick(["super[Symbol.iterator]()", "super.values()", "super.keys()", `[${this.mark()}].values()`, `[...super[Symbol.iterator]()].values()`, `[...super.entries()].values()`])}; }`),
        () => add("forEach", () => `forEach(f: any, t?: any): void { super.forEach((v: any, k: any, m: any): any => { ${this.see("v")}; ${this.see("k")}; ${this.see("m")}; f.call; }, t); }`), () => add("size", () => `get size(): any { ${this.see("this")}; ${this.see("super.size")}; return super.size; }`), () => add("many", () => `many(): any { ${this.see("super.size")}; return super.size; }`), () => add("values", () => `values(): any { return ${r.pick(["super.keys()", `[${this.mark()}].values()`, "super.values()"])}; }`),
      ] : []),
    ])();
    if (r.chance(0.5)) {
      const up = lib ? r.pick(["xs[0]", "...xs", "[]", `new Map([[${this.mark()}, ${this.mark()}]])`, `new Set([${this.mark()}])`]) : r.pick(["...xs", "xs[0]", "xs[1], ...xs", ""]);
      parts.push(`constructor(...xs: any[]) { ${parent ? r.pick([`super(${up});`, `const go = (): any => super(${up}); go();`]) : ""} ${this.see("this")}; ${r.pick([`${this.see("xs[0]")};`, `(this as any).y = ${r.pick(["xs[0]", inner ? "a" : "xs[1]"])};`, `(this as any).x = xs[0];`, `${this.see("(this as any).y")};`])} }`);
    }
    return parts.join(" ").replace(/f\.call \? \(\(\) => this\)\(\) : this/g, "(() => this)()").replace(/ f\.call;/g, "");
  }
  o() { return this.r.pick(this.vars); }
  c() { return this.r.pick([...this.cls, `mk(${this.r.pick([this.mark(), "v", this.o()])})`, `${this.o()}.constructor`]); }
  arg() { const r = this.r; return r.pick([() => "v", () => this.mark(), () => this.o(), () => `[${this.mark()}]`, () => `[[${this.mark()}, ${this.mark()}]]`, () => `...[${this.mark()}]`, () => `...${this.o()}`, () => "w"])(); }
  args() { return Array.from({ length: this.r.below(3) }, () => this.arg()).join(", "); }
  value() {
    const r = this.r, o = this.o();
    return r.pick([
      () => `${o}.${r.pick(["x", "y", "z", "size > 0"])}`, () => `${o}.m?.(${this.args()})`, () => `${o}.px?.(${r.pick(["", this.o(), "v"])})`, () => `${o}.pm?.(${this.o()}, ${this.arg()})`, () => `${o}.pg?.(${this.o()}${r.chance(0.5) ? `, ${this.mark()}` : ""})`,
      () => `${this.c()}.${r.pick(["of?.(" + this.args() + ")", "st", "sq", `ps?.(${this.c()})`, "me?.()"])}`, () => `new (${this.c()})(${this.args()})`, () => `[...${o}][${r.below(2)}]`, () => `${o}.get?.(${r.pick(["v", "1", this.mark()])})`,
      () => `[...${o}.${r.pick(["keys", "values", "entries"])}()][0]`, () => `${o}.${r.pick(["keys", "values", "entries"])}?.().next().value`, () => `${o}.set?.(1, ${this.mark()})`, () => `${o}.add?.(${this.mark()})`, () => `${o}.say?.()`, () => `${o}.${r.pick(["hm", "hg"])}?.(${this.o()})`, () => `${o}.many?.()`, () => `${o}.size`,
      () => `[...${o}].values().${r.pick([`map((x: any): any => { ${this.see("x")}; return ${r.pick(["x", this.mark()])}; }).toArray()[0]`, `filter((x: any): any => { ${this.see("x")}; return true; }).take(1).toArray()[0]`, `flatMap((x: any): any => [x, ${this.mark()}]).toArray()[1]`, `find((x: any): any => { ${this.see("x")}; return true; })`, `reduce((x: any, y: any): any => { ${this.see("x")}; ${this.see("y")}; return y; }, ${this.mark()})`, "toArray()[0]", "drop(0).next().value"])}`,
      () => `new Map(${o}).values().next().value`, () => `new Set(${o}).values().next().value`, () => `{ ...${o} }.${r.pick(["x", "y", "z"])}`.replace(/^(\{.*\})\./, "($1 as any)."), () => `(({ x: p, ...q }: any): any => { ${this.see("p")}; ${this.see("q.y")}; return q; })(${o}).${r.pick(["x", "y", "z"])}`,
    ])();
  }
  statement(d) {
    const r = this.r, o = this.o();
    return r.pick([
      () => `v = ${this.value()}; ${this.see("v")};`, () => `${this.see(this.value())};`, () => `${this.see(this.value())};`, () => `${o}.${r.pick(["x", "y", "z"])} = ${r.pick([this.mark(), "v", this.o()])}; ${this.see(`${o}.${r.pick(["x", "y", "z"])}`)};`, () => `${o}.sx?.(${this.o()}, ${this.mark()});`,
      () => `${this.c()}.${r.pick(["st", "sq"])} = ${this.mark()}; ${this.see(`${this.c()}.st`)}; ${this.see(`${this.c()}.sq`)};`, () => `${o} = new (${this.c()})(${this.args()});`,
      () => `if (${o} instanceof ${this.c()}) { ${this.see(o)}; ${d ? this.statement(d - 1) : ""} } else { ${this.see(o)}; }`, () => `const t${this.n}: any = ${r.pick([this.value(), this.o(), "v"])}; if (t${this.n} instanceof ${this.c()}) { ${this.see(`t${this.n}`)}; } else { ${this.see(`t${this.n}`)}; } if ("${r.pick(["x", "y", "m", "size", "z", "of"])}" in t${this.n}) { ${this.see(`t${this.n}`)}; } else { ${this.see(`t${this.n}`)}; } if (t${this.n}.${r.pick(["x", "y"])} === ${r.pick(["v", `${this.o()}.x`, "w"])}) { ${this.see(`t${this.n++}`)}; }`,
      () => `for (const x of ${o}) { tick(); ${this.see("x")}; ${this.see("x?.[0]")}; ${this.see("x?.[1]")}; ${r.chance(0.3) ? "break;" : ""} }`, () => `${o}.forEach?.((x: any, y: any, z: any): any => { ${this.see("x")}; ${this.see("y")}; ${this.see("z")}; });`, () => `[w, ${o}.${r.pick(["x", "y"])}] = ${this.o()}; ${this.see("w")};`,
      () => `try { throw ${this.value()}; } catch (e) { ${this.see("e")}; w = e; } finally { ${this.see("w")}; }`,
      () => `const e${this.n}: any = { [Symbol.iterator](): any { ${this.see("this")}; return { i: 0, next(): any { tick(); if (this.i++ > ${r.below(2)}) throw ${this.mark()}; return { value: ${r.pick(["v", this.mark()])}, done: false }; }, return(): any { ${this.see("this")}; v = ${this.mark()}; return ${r.pick(["{ }", "this"])}; } }; } }; try { ${r.pick([`for (const x of e${this.n}) { ${this.see("x")}; ${r.chance(0.5) ? `throw ${this.mark()};` : ""} }`, `const [x, ...y]: any = e${this.n}; ${this.see("x")};`, `${o}.m?.(...e${this.n});`, `new Set(e${this.n});`, `w = [...e${this.n}];`, `[w] = e${this.n}; ${this.see("w")};`])} } catch (e) { ${this.see("e")}; } ${this.see("v")}; void e${this.n++};`,
      () => `const g${this.n}: any = [${this.mark()}, ${this.mark()}].values(); ${r.pick(["", `g${this.n}.next = (): any => ({ value: ${this.mark()}, done: cnt++ > 1 });`, `g${this.n}.return = (): any => { v = ${this.mark()}; return { }; };`])} let cnt = 0; void cnt; ${this.see(`g${this.n}.${r.pick(["next().value", "toArray()[0]", "find((): any => true)", "map((x: any): any => [x]).toArray()[0]", "take(1).toArray()[0]"])}`)}; for (const x of g${this.n++}) { ${this.see("x")}; }`,
    ])();
  }
}
