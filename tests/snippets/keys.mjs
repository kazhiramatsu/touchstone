// Names that are made as the program runs, and what the library makes of objects, texts, numbers and errors; its functions
// as values.
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  snippet(i) {
    const r = this.r;
    this.i = i; this.ids = new Set(); this.k = 0; this.n = 0; this.marks = [];
    const out = [`const sym: any = Symbol("s"), reg: any = Symbol.for("r"), named = (k: any): any => \`\${k}\`;`], tops = [];
    (r.chance(0.6) ? out : tops).push(`class M${i} { ${this.body()} } class L${i} extends M${i} { ${r.chance(0.5) ? this.body() : ""} } class F${i} extends ${r.pick(["Error", "TypeError", "RangeError"])} { ${this.failing()} }`);
    out.push(`let v: any = ${this.mark()}, w: any, c = 0;`);
    this.vs = ["v", "w"];
    this.os = [];
    // (what is stored under such names goes to the first two, which are objects: no rule follows it on others)
    for (const j of [0, 1, 2, 3]) { const made = j < 2 ? this.object(2) : this.thing(2); out.push(`let o${j}: any; try { o${j} = ${made}; } catch { o${j} = { x: v }; }`); this.os.push(`o${j}`); }
    for (let k = 0, m = 7 + r.below(9); k < m; k++) out.push(`try { ${this.statement(2)} } catch (e) { ${r.chance(0.2) ? "w = e;" : ""} }`);
    for (const x of [...this.vs, ...this.os]) out.push(`${this.see(x)};`);
    for (const o of this.os) out.push(`try { ${this.see(`${o}.x`)}; ${this.see(`${o}[1]`)}; ${this.see(`${o}[named("x")]`)}; for (const k in ${o}) { tick(); ${this.see(`${o}[k]`)}; } } catch { }`);
    const marks = this.marks.map((m) => `class ${m} { }`).join(" ");
    return { text: `${marks} ${tops.join(" ")}\nfunction s${i}(n: number): any { tick(); ${out.join(" ")} }`, call: `s${i}(1)`, ids: this.ids };
  }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  mark() { const m = `K${this.i}_${this.k++}`; this.marks.push(m); return `new ${m}()`; }
  /** A name by itself, and one that nobody knows before the program runs. */
  name() { return this.r.pick(["x", "x", "y", "m", "g", "1", "0", "length", "toString", "constructor"]); }
  /** (That no text which a program makes as it runs is one of seven names is assumed, see DESIGN: `constructor` is one of them.) */
  made() { const k = this.name(); return k === "constructor" ? "toString" : k; }
  key() {
    const r = this.r;
    return r.pick([() => `named("${this.made()}")`, () => `named("${this.made()}")`, () => `"${this.name()}"`, () => `"${r.pick(["x", "y"])}" + (c < 0 ? "!" : "")`, () => "c", () => "c++ % 3", () => "c + 1", () => "1", () => "sym", () => "reg", () => "true", () => "undefined", () => "-1", () => "1n",
      () => `({ toString(): any { ${this.see("this")}; return "${r.pick(["x", "y", "1"])}"; } })`, () => `[named("${r.pick(["x", "y"])}")]`])();
  }
  body() {
    const r = this.r, parts = [], has = new Set(), add = (k, t) => { if (!has.has(k)) { has.add(k); parts.push(t); } };
    for (let j = 0, n = 2 + r.below(5); j < n; j++) r.pick([
      () => add("x", `x: any = ${this.mark()};`), () => add("y", `y: any = ${this.mark()};`), () => add("y", "y: any;"), () => add("1", `1: any = ${this.mark()};`),
      () => add("m", `m(z?: any): any { ${this.see("this")}; ${this.see("z")}; return z; }`), () => add("g", `get g(): any { ${this.see("this")}; return ${r.pick(["this.x", this.mark()])}; }`),
      () => add("g", `set g(z: any) { ${this.see("z")}; this.x = z; }`), () => add("g", `get g(): any { return this.y; } set g(z: any) { ${this.see("z")}; this.y = z; }`),
      () => add("sx", `static x: any = ${this.mark()};`), () => add("sm", `static m(z?: any): any { ${this.see("this")}; return z; }`), () => add("sg", `static get g(): any { return ${this.mark()}; } static set g(z: any) { ${this.see("z")}; }`),
      () => add("text", `toString(): any { ${this.see("this")}; return "${r.pick(["x", "y"])}"; }`), () => add("json", `toJSON(k: any): any { ${this.see("k")}; return ${r.pick(["{ ...this, toJSON: undefined }", "1", `{ x: ${this.mark()} }`])}; }`),
    ])();
    return parts.join(" ");
  }
  failing() {
    const r = this.r;
    return r.pick([() => "", () => `more: any = ${this.mark()};`, () => `get name(): any { ${this.see("this")}; return "named"; }`, () => `constructor(z?: any) { super("t", { cause: z }); ${this.see("this")}; }`, () => `more: any; constructor(z?: any) { super(); this.more = z; this.name = "own"; }`,
      () => `toString(): any { ${this.see("this")}; return super.toString(); }`, () => `get cause(): any { return ${this.mark()}; }`])();
  }
  /** An object that may be given anything under any name. */
  object(d) {
    const r = this.r, V = () => this.value(d - 1);
    return r.pick([
      () => `{ x: ${V()}, y: ${V()} }`, () => `{ x: ${V()}, ${r.pick([`1: ${V()}`, `get g(): any { ${this.see("this")}; return ${this.mark()}; }`, `set y(z: any) { ${this.see("z")}; }`, `m(): any { ${this.see("this")}; return this.x; }`, `toString(): any { ${this.see("this")}; return "y"; }`])} }`, () => "{ }",
      () => `{ [${this.key()}]: ${V()}, y: ${V()} }`, () => `{ y: ${V()}, [${this.key()}]: ${V()} }`, () => `new M${this.i}()`, () => `new L${this.i}()`, () => `new M${this.i}()`, () => "Object.create(null)", () => `new F${this.i}(${V()})`,
      () => `Object.assign(${r.pick(["{ }", `new M${this.i}()`, `{ x: ${V()} }`])}, ${this.o()}, ${r.pick([`{ y: ${V()} }`, "null", "\"ab\""])})`, () => `Object.fromEntries([[${this.key()}, ${V()}], ["y", ${V()}]] as any)`, () => `Object.fromEntries(Object.entries(${this.o()}))`, () => `{ ...${this.o()}, ${r.pick(["x", "y"])}: ${V()} }`,
    ])();
  }
  thing(d) {
    const r = this.r, V = () => this.value(d - 1);
    return r.pick([() => this.object(d), () => this.object(d), () => `M${this.i}`, () => `L${this.i}`, () => `[${V()}, ${V()}]`, () => `[${V()}]`, () => `new Int32Array(${r.pick(["2", "[1, 2]", "{ length: 2, 0: 1 }"])})`, () => `new Map<any, any>([[${V()}, ${V()}]])`,
      () => `new Error("e", { cause: ${V()} })`, () => `new Date(0)`, () => `JSON.parse('{ "x": [1, { "y": 2 }], "1": "t" }')`])();
  }
  /** One of the first two. */
  own() { return this.r.pick(this.os.slice(0, 2)); }
  o() { return this.os.length ? this.r.pick(this.os) : "({ } as any)"; }
  value(d) {
    const r = this.r;
    if (d <= 0) return r.pick([() => this.mark(), () => this.mark(), () => "v", () => "1", () => `"t"`, () => "undefined", () => "c"])();
    const o = this.o();
    return r.pick([
      () => this.mark(), () => `${o}[${this.key()}]`, () => `${o}[${this.key()}]`, () => `${o}.${r.pick(["x", "y", "g", "more", "cause", "name", "message"])}`, () => `${o}[${r.pick(["0", "1", "c"])}]`,
      () => `Object.values(${o})[${r.below(2)}]`, () => `Object.entries(${o})[0]?.[1]`, () => `Object.entries(${o}).map(([k, z]: any): any => { ${this.see("z")}; return z; })[0]`, () => `Object.keys(${o}).map((k: any): any => ${this.o()}[k])[0]`,
      () => `Array.from(${r.pick([o, `{ length: 2, 0: ${this.mark()} }`, `[${this.mark()}]`])} as any${r.chance(0.5) ? `, (z: any, j: any): any => { ${this.see("z")}; return ${r.pick(["z", this.mark()])}; }` : ""})[0]`, () => `Array.of(v, ${this.mark()})[${r.below(2)}]`,
      () => `Array.from(...([[${this.mark()}], function (this: any, z: any): any { ${this.see("this")}; return ${r.pick(["this", "z"])}; }, ${this.mark()}] as [any, any, any]))[0]`,
      () => `JSON.parse(JSON.stringify(${o}${r.chance(0.4) ? `, function (this: any, k: any, z: any): any { ${this.see("this")}; ${this.see("z")}; return ${r.pick(["z", "k === \"\" ? z : 1"])}; }` : ""}) ?? "null"${r.chance(0.3) ? `, (k: any, z: any): any => { ${this.see("z")}; return z; }` : ""})`,
      () => `[v, ${this.mark()}].map(${r.pick(["String", "Number", "Boolean", "Object.keys", "Array.isArray", "encodeURIComponent", "Object.freeze", "Object.values"])} as any)[${r.below(2)}]`, () => `[v, 0, ${this.mark()}].filter(Boolean)[1]`,
      () => `"a-b".${r.pick([`replace(/[ab]/g, (...zs: any[]): any => { ${this.see("zs[0]")}; w = ${this.mark()}; return ${r.pick(["\"c\"", `{ toString(): any { ${this.see("this")}; return "d"; } }`])}; })`, "split(\"-\")[1]", "match(/a/)?.[0]", "replaceAll(\"a\", v)"])}`,
      () => `Object.${r.pick(["freeze", "seal"])}(${o})`, () => `(${r.pick(["o0", "o1", "o2"])} as any).constructor?.x`, () => `new Int32Array([${this.mark()}, { valueOf(): any { ${this.see("this")}; return 3; } }] as any)[c]`,
      () => `${o} instanceof ${r.pick(["Error", `M${this.i}`, `F${this.i}`, "TypeError", "Map", "Date"])} ? ${o} : ${this.mark()}`, () => `${this.key()} in ${o} ? ${o}[named("x")] : v`, () => `Object.hasOwn(${o}, ${this.key()}) ? ${this.mark()} : v`,
    ])();
  }
  statement(d) {
    const r = this.r, o = this.o(), p = this.own();
    return r.pick([
      () => `${p}[${this.key()}] = ${this.value(1)}; ${this.see(`${p}[${this.key()}]`)};`, () => `${p}[${this.key()}] = ${this.mark()}; ${this.see(`${p}.${r.pick(["x", "y", "g"])}`)}; ${this.see(`${p}[${this.key()}]`)};`, () => `${this.see(`${o}[${this.key()}]`)}; ${this.see(this.value(1))};`,
      () => `v = ${this.value(1)}; ${this.see("v")};`, () => `${r.pick(this.vs)} = ${this.value(1)};`, () => `${p} = ${this.object(2)}; ${this.see(`${p}[${this.key()}]`)};`, () => `for (const k in ${o}) { tick(); ${this.see(`${this.o()}[k]`)}; ${r.chance(0.4) ? `${this.own()}[k] = ${this.mark()};` : ""} }`,
      () => `for (w of Object.values(${o})) { tick(); ${this.see("w")}; }`, () => `delete ${o}${r.pick([".x", `[${this.key()}]`])}; ${this.see(`${o}.x`)};`, () => `Object.assign(${p}, ${this.o()}, { [${this.key()}]: ${this.mark()} }); ${this.see(`${p}.${r.pick(["x", "y"])}`)};`,
      () => `const { [${this.key()}]: p, ...q }: any = ${o}; ${this.see("p")}; ${this.see("q.x")}; ${this.see(`q[${this.key()}]`)};`, () => `try { throw new F${this.i}(${this.value(1)}); } catch (e: any) { ${this.see("e")}; ${this.see("e.more")}; ${this.see("e.cause")}; ${this.see("e.message")}; w = \`\${e}\`; }`,
      () => `try { (undefined as any).x; } catch (e: any) { ${this.see("e")}; if (e instanceof ${r.pick(["TypeError", "Error", `F${this.i}`])}) { ${this.see("e")}; w = e; } else { ${this.see("e")}; } }`, () => `const f${this.n}: any = ${r.pick(["Object.values", "Object.entries", "Object.assign", "Object.fromEntries"])}; ${this.see(`f${this.n++}(${r.pick([o, `[[${this.key()}, ${this.mark()}]]`])})?.x`)};`,
      () => `const t${this.n} = ${this.key()}; ${p}[t${this.n}] = ${this.mark()}; ${this.see(`${p}[t${this.n++}]`)};`, () => `if ("${r.pick(["x", "y", "toString"])}" in ${o}) { ${this.see(o)}; ${d ? this.statement(d - 1) : ""} } else { ${this.see(o)}; }`,
      () => `class N${this.n} { [${this.key()}]: any = ${this.mark()}; x: any = v; } o0 = new N${this.n++}(); ${this.see("o0.x")}; ${this.see(`o0[${this.key()}]`)};`, () => `${p}[${this.key()}] ${r.pick(["??=", "||=", "&&="])} ${this.mark()}; ${this.see(`${p}.x`)};`, () => `[${p}[${this.key()}], w] = [${this.mark()}, ${p}[${this.key()}]]; ${this.see("w")}; ${this.see(`${p}.y`)};`,
      () => `new Map([[${this.key()}, ${this.mark()}]] as any).forEach((z: any, k: any): any => { ${p}[k] = z; }); ${this.see(`${p}.x`)};`,
      // (a method borrowed for an object that may run code at every step)
      () => `const x = { get length() { return { valueOf() { ${this.see("this")}; return 1; } }; }, get 0() { ${this.see("this")}; return ${this.mark()}; } }; const map = Array.prototype.map; const ys = map.call(x, function (this: any, z: any, i: number, a: any) { ${this.see("this")}; ${this.see("z")}; ${this.see("a")}; return ${r.pick(["z", "this", "a"])}; }, ${this.mark()}); ${this.see("ys[0]")};`,
      () => `const x = { length: 0, set 0(z: any) { ${this.see("z")}; w = z; } }; const put = Array.prototype.${r.pick(["push", "unshift"])}.bind(x); put(${this.mark()}); ${this.see("w")};`,
      () => `const xs: any = { length: 2, 0: ${this.mark()}, 1: v }; Array.prototype.splice.apply(xs, { length: 3, 0: 1, 1: 1, get 2() { return ${this.mark()}; } } as any); ${this.see("xs[1]")};`,
      () => `const P = Array.prototype, slice = P.slice; const a = Reflect.apply(slice, { 0: ${this.mark()}, length: 1 }, []); ${this.see("a[0]")};`,
      () => `const x = Object.prototype.valueOf.call(${r.pick([o, this.mark(), "v", '"abc"'])}); ${this.see("x")}; w = String.prototype.toUpperCase.call({ toString() { ${this.see("this")}; return "b"; } });`,
      // (what the library defines on an object, and what it tells of it)
      () => { const k = this.name(); return `Object.defineProperty(${p}, "${k}", { value: ${this.mark()}, writable: true, enumerable: ${r.pick(["true", "false"])}, configurable: true }); ${this.see(`${p}["${k}"]`)}; ${this.see(`${p}[${this.key()}]`)};`; },
      () => { const k = this.name(); return `Object.defineProperty(${p}, "${k}", { ${r.pick(["enumerable: false, ", "enumerable: true, ", "writable: true, ", ""])}configurable: true }); ${this.see(`${p}["${k}"]`)}; ${this.see(`${p}[${this.key()}]`)}; ${this.see(`Object.assign({ set ${k}(z: any) { ${this.see("z")}; } }, ${p})`)};`; },
      () => { const k = this.name(); return `Object.defineProperty(${p}, "${k}", { get(): any { ${this.see("this")}; return ${this.mark()}; }, configurable: true }); ${this.see(`${p}["${k}"]`)}; ${this.see(`${p}[${this.key()}]`)};`; },
      () => { const k = this.name(); return `Object.defineProperty(${p}, "${k}", { set(z: any) { ${this.see("this")}; ${this.see("z")}; }, configurable: true }); ${p}["${k}"] = ${this.mark()};`; },
      () => `Object.defineProperties(${p}, { ${r.pick(["x", "y"])}: { value: ${this.mark()}, configurable: true } }); ${this.see(`${p}.x`)}; ${this.see(`${p}.y`)};`,
      () => `const d${this.n} = Object.getOwnPropertyDescriptor(${o}, ${this.key()}); ${this.see(`d${this.n}?.value`)}; ${this.see(`d${this.n}?.get`)}; ${this.see(`d${this.n++}?.set`)};`,
      () => `${this.see(`Reflect.get(${o}, ${this.key()})`)}; Reflect.set(${p}, ${this.key()}, ${this.mark()}); ${this.see(`Reflect.has(${o}, ${this.key()})`)}; ${this.see(`${p}.x`)};`,
      () => `for (const k of Reflect.ownKeys(${o})) { tick(); ${this.see(`(${o} as any)[k]`)}; }`, () => { const f = `(z: any): void => { ${this.see("z")}; }`, x = this.mark(); return this.r.chance(0.05) ? `setTimeout(...([${f}, 0, ${x}] as [any, any, any]));` : `setTimeout(${f}, 0, "b");`; },
    ])();
  }
}
