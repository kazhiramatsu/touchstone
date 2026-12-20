// Generators: what is yielded, returned and handed in by `next`, `return` and `throw`, what `yield*` passes on, and a property
// that is tested on one side of a `yield` or of a call that resumes a generator and read on the other, where the other side
// may have changed it.
export const HEAD = `let fuel = 0;
const see = (_id: number, _v: any): void => { };
let c = 7;
class P { own: any; }
class A extends P { t: any = "a"; kind: number = 1; }
class B extends P { t: any = "b"; kind: number = 2; }
`;
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  good() { this.ks.push("A"); return `new K${this.i}_${this.ks.length - 1}()`; }
  bad() { this.ks.push("B"); return `new K${this.i}_${this.ks.length - 1}()`; }
  see(e = "s.e") { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  bit() { return `((c = (c * 5 + 3) % 1024) & ${1 << (this.r.below(4) + 2)}) === 0`; }
  test() { return this.r.pick(["s.e instanceof A", "s.e instanceof A", "s.e.kind === 1", "s.e?.t === \"a\"", "!(s.e instanceof B)"]); }
  /** Something to yield, return or hand in. */
  val() { const r = this.r; return r.pick([() => this.good(), () => this.bad(), () => this.good(), () => "s.e", () => "undefined", () => "1", () => `(s.e = ${this.bad()})`])(); }
  /** What `yield*` goes through. */
  over() {
    const r = this.r, i = this.i;
    return r.pick([() => `[${this.val()}, ${this.val()}]`, () => `h${i}(s)`, () => `h${i}(s)`, () => `new It${i}(s)`, () => `new Set([${this.val()}])`, () => `new Map([[1, ${this.val()}]]).values()`, () => "\"ab\"", () => `[${this.val()}].values()`, () => `g${i}(s, 0)`]) ();
  }
  /** A statement of a generator's body. */
  inside(d) {
    const r = this.r, s = (e) => `${this.see(e)};`, b = () => `{ ${this.inside(d - 1)} ${r.chance(0.5) ? this.inside(d - 1) : ""} }`, v = `y${this.n++}`;
    return r.pick([
      () => `yield ${this.val()};`, () => `yield ${this.val()};`, () => `${s(`yield ${this.val()}`)}`, () => `const ${v} = yield ${this.val()}; ${s(v)}`, () => `${s()} yield; ${s()}`,
      () => `${s(`yield* ${this.over()}`)}`, () => `yield* ${this.over()}; ${s()}`, () => `const ${v} = yield* ${this.over()}; ${s(v)} ${s()}`,
      () => `s.e = ${this.val()};`, () => `s.e = ${this.bad()};`, () => `${s()}`,
      ...(d > 0 ? [
        () => `if (${this.test()}) { ${s()} yield ${this.val()}; ${s()} }`, () => `if (${this.test()}) { ${s()} ${this.inside(d - 1)} ${s()} }`, () => `if (${this.test()}) { ${s()} yield* ${this.over()}; ${s()} }`,
        () => `if (!(${this.test()})) return ${this.val()}; ${s()} ${this.inside(d - 1)} ${s()}`, () => `if (${this.bit()}) return ${this.val()};`,
        () => `try ${b()} finally { ${s()} ${r.chance(0.5) ? `yield ${this.val()};` : ""} ${s()} }`, () => `try ${b()} catch (${v}) { ${s(v)} ${s()} }`,
        () => `for (let ${v} = 0; ${v} < 2; ${v}++) { if (--fuel < 0) return; ${this.inside(d - 1)} }`, () => `while (${this.test()}) { if (--fuel < 0) return; ${s()} ${this.inside(d - 1)} ${s()} }`,
        () => `for (const ${v} of ${this.over()}) { if (--fuel < 0) return; ${s(v)} ${this.inside(d - 1)} }`,
        () => `{ const f${v} = (): any => { s.e = ${this.bad()}; return 1; }; ${r.chance(0.5) ? `yield f${v};` : `f${v}();`} ${s()} }`,
      ] : []),
    ])();
  }
  /** What resumes a generator, or goes through one. */
  resume(it) {
    const r = this.r, i = this.i;
    return r.pick([
      () => `${it}.next(${this.val()})`, () => `${it}.next()`, () => `${it}.next(${this.val()}).value`, () => `${it}.return(${this.val()})`, () => `${it}.return(${this.val()}).value`,
      () => `${it}.throw(${this.val()})`, () => `${it}.next(${this.val()}).extra`, () => `${it}.throw(${this.val()}).extra`, () => `[...${it}]`, () => `[...g${i}(s, 1)][0]`, () => `Array.from(${it})`, () => `new Set(${it})`, () => `Math.max(...(${it} as any))`,
      () => `(([q0, q1]: any) => q1)(${it})`, () => `([q0, q1] = ${it}, q1)`, () => `${it}[Symbol.iterator]().next()`, () => `step${i}(${it}, s)`, () => `l${i}.next(${this.val()})`,
    ])();
  }
  /** A statement of the function that uses them. */
  outside(d) {
    const r = this.r, i = this.i, s = (e) => `${this.see(e)};`, x = (e) => `try { ${s(e)} } catch (e) { ${s("e")} }`, v = `v${this.n++}`, it = r.pick(["it", "it", "it2"]);
    return r.pick([
      () => x(this.resume(it)), () => x(this.resume(it)), () => `s.e = ${this.val()};`, () => `${s()}`,
      () => `${it} = g${i}(s, ${r.below(3)});`, () => `${it} = ${r.pick([`h${i}(s)`, `l${i}.m(s)`, `(function* (): Generator<any, any, any> { ${this.inside(1)} })()`, `l${i}[Symbol.iterator]()`])};`,
      ...(d > 0 ? [
        () => `if (${this.test()}) { ${s()} ${x(this.resume(it))} ${s()} }`, () => `if (${this.test()}) { ${s()} ${x(this.resume(it))} ${s()} }`, () => `if (${this.test()}) { ${s()} ${this.outside(d - 1)} ${s()} }`,
        () => `for (const ${v} of g${i}(s, ${r.below(3)})) { if (--fuel < 0) break; ${s(v)} ${s()} ${this.outside(d - 1)} }`,
        () => `if (${this.test()}) for (const ${v} of ${it}) { if (--fuel < 0) break; ${s()} ${s(v)} }`,
        () => `try { ${this.outside(d - 1)} } finally { ${s()} }`,
      ] : []),
    ])();
  }
  snippet(i) {
    const r = this.r;
    this.i = i; this.ks = []; this.ids = new Set(); this.n = 0;
    const body = (k) => Array.from({ length: k }, () => this.inside(2)).join(" ");
    const g = `function* g${i}(s: any, k: number): Generator<any, any, any> { if (--fuel < 0 || k < 0) return; ${body(2 + r.below(3))} ${r.chance(0.5) ? `return ${this.val()};` : ""} }`;
    const h = `function* h${i}(s: any): Generator<any, any, any> { if (--fuel < 0) return; ${body(1 + r.below(2))} ${r.chance(0.6) ? `return ${this.val()};` : ""} }`;
    const it = `class It${i} { n = 0; s: any; constructor(s: any) { this.s = s; } next(v?: any): any { const s = this.s; ${this.see("v")}; ${r.chance(0.5) ? `s.e = ${this.val()};` : ""} return { done: this.n++ > 1, value: ${this.val()}, extra: ${this.val()} }; } [Symbol.iterator](): any { return this; } ${r.chance(0.5) ? `return(v?: any): any { const s = this.s; ${this.see("v")}; return { done: true, value: ${this.val()}, extra: ${this.val()} }; }` : ""} ${r.chance(0.5) ? `throw(v?: any): any { const s = this.s; ${this.see("v")}; return { done: ${this.bit()}, value: ${this.val()}, extra: ${this.val()} }; }` : ""} }`;
    const l = `class L${i} { s: any = undefined; *m(s: any): Generator<any, any, any> { this.s = s; ${body(1 + r.below(2))} } *[Symbol.iterator](): Generator<any, any, any> { const s = this.s ?? { e: undefined }; ${body(1)} } next(v?: any): any { const s = this.s ?? { e: undefined }; ${this.see("v")}; return { done: false, value: ${this.val()} }; } }`;
    const step = `function step${i}(it: any, s: any): any { if (--fuel < 0) return; return it.next(${this.val()}); }`;
    const start = `const s: any = { e: ${this.good()} }, l${i} = new L${i}(); let it: any = g${i}(s, n), it2: any = h${i}(s), q0: any, q1: any; l${i}.s = s;`;
    const steps = Array.from({ length: 3 + r.below(4) }, () => this.outside(2)).join(" ");
    const text = `${g}\n${h}\n${it}\n${l}\n${step}\nfunction s${i}(n: number): any { if (--fuel < 0 || n < 0) return; ${start} ${steps} ${this.see("s.e")}; }`;
    return { text: `${this.ks.map((b, k) => `class K${i}_${k} extends ${b} { } `).join("")}\n${text}`, call: `for (let q = 0; q < 4; q++) { fuel = 40; try { s${i}(q); } catch { } }`, ids: this.ids };
  }
}
