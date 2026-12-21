// Async generators and `for await`: what an async generator yields, returns and is handed by `next`, `return` and `throw`,
// what `for await` and `yield*` go through (another async generator, an array of promises, an object with an async iterator
// of its own, a generator, a string), and a property that is tested on one side of a `yield`, an `await` or a round of
// `for await` and read on the other.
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
  /** Something to yield, to hand in or to give back. */
  val() { const r = this.r; return r.pick([() => this.good(), () => this.bad(), () => this.good(), () => "s.e", () => "undefined", () => "1", () => `(s.e = ${this.bad()})`])(); }
  /** What can be waited for, or yielded: a promise, a thenable or anything else. (TypeScript itself fails on an array that
   *  `for await` goes through with a `then` that is no function, or that takes no function: there is none of those.) */
  wait(odd = true) {
    const r = this.r, i = this.i, v = () => this.val();
    return r.pick([() => `Promise.resolve(${v()})`, () => `Promise.reject(${v()})`, () => v(), () => v(), () => `new Th${i}(${v()})`, ...(odd ? [() => `{ then: ${v()} }`] : []),
      () => `(async (): Promise<any> => ${v()})()`, () => `new Promise<any>((ok) => setTimeout(() => ok(${v()}), 0))`])();
  }
  /** What `for await` and `yield*` go through. */
  source() {
    const r = this.r, i = this.i;
    return r.pick([
      () => `ag${i}(s, k - 1)`, () => `ag${i}(s, k - 1)`, () => `[${this.wait(false)}, ${this.val()}]`, () => `new Set([${this.val()}])`, () => `"ab"`,
      () => `own${i}(s, ${this.val()})`, () => `sync${i}(s)`, () => `{ [Symbol.asyncIterator]: () => ag${i}(s, k - 1) }`,
      () => `(async function* (): AsyncGenerator<any> { yield ${this.wait()}; ${this.see()}; })()`,
    ])();
  }
  /** A statement of the async generator. */
  inside(d) {
    const r = this.r, s = (e) => `${this.see(e)};`, v = `y${this.n++}`;
    return r.pick([
      () => `yield ${this.wait()};`, () => `const ${v} = yield ${this.wait()}; ${s(v)}`, () => `${s(`yield* ${this.source()}`)}`, () => `${s(`await ${this.wait()}`)}`,
      () => `s.e = ${this.val()};`, () => `s.e = ${this.bad()};`, () => `${s()}`, () => `${s()} yield ${this.val()}; ${s()}`, () => `try { ${s(`await ${this.wait()}`)} } catch (${v}) { ${s(v)} }`,
      ...(d > 0 ? [
        () => `for await (const ${v} of ${this.source()}) { if (--fuel < 0) return; ${s(v)} ${this.inside(d - 1)} }`, () => `if (${this.test()}) { ${s()} yield ${this.wait()}; ${s()} }`,
        () => `if (${this.test()}) { ${s()} for await (const ${v} of ${this.source()}) { ${s()} ${s(v)} } ${s()} }`, () => `if (${this.test()}) { ${s()} ${this.inside(d - 1)} ${s()} }`,
        () => `if (${this.bit()}) return ${this.wait()};`, () => `try { ${this.inside(d - 1)} } finally { ${s()} yield ${this.wait()}; ${s()} }`,
        () => `try { ${this.inside(d - 1)} } catch (${v}) { ${s(v)} yield ${v}; }`,
      ] : []),
    ])();
  }
  /** A statement of the async function that goes through them. */
  driving(d) {
    const r = this.r, i = this.i, s = (e) => `${this.see(e)};`, v = `w${this.n++}`;
    return r.pick([
      () => `for await (const ${v} of ${this.source()}) { if (--fuel < 0) return; ${s(v)} }`, () => `for await (const ${v} of ${this.source()}) { ${s(v)} ${r.chance(0.5) ? "break;" : `s.e = ${this.val()};`} }`,
      () => `const ${v} = ag${i}(s, k); ${s(`(await ${v}.next(${this.val()})).value`)} ${s(`(await ${v}.next(${this.val()})).value`)} ${s(`(await ${v}.return(${this.wait()})).value`)}`,
      () => `const ${v} = ag${i}(s, k); await ${v}.next(); try { ${s(`(await ${v}.throw(${this.val()})).value`)} } catch (e) { ${s("e")} }`,
      () => `const ${v} = ag${i}(s, k); ${s(`(await ${v}.next()).value`)} try { ${s(`(await ${v}.return(${this.wait()})).value`)} } catch (e) { ${s("e")} } ${s(`(await ${v}.next(${this.val()})).value`)}`,
      () => `s.e = ${this.val()};`, () => `${s()}`, () => `${s(`await ${this.wait()}`)}`,
      ...(d > 0 ? [
        () => `if (${this.test()}) { ${s()} for await (const ${v} of ${this.source()}) ${s(v)} ${s()} }`, () => `if (${this.test()}) { ${s()} await ag${i}(s, k).next(); ${s()} }`,
        () => `for await (const ${v} of ${this.source()}) if (${this.test()}) { ${s()} ${s(v)} ${s()} }`, () => `try { ${this.driving(d - 1)} } finally { ${s()} }`,
      ] : []),
    ])();
  }
  /** A statement of the function that calls them, which waits for nothing. */
  outside() {
    const r = this.r, i = this.i, s = (e) => `${this.see(e)};`;
    return r.pick([
      () => `void d${i}(s, ${r.below(3)}).catch((e: any) => { ${s("e")} });`, () => `s.e = ${this.val()};`, () => `${s()}`,
      () => `if (${this.test()}) { ${s()} void ag${i}(s, ${r.below(2)}).next().catch(() => 0); ${s()} }`, () => `if (${this.test()}) { ${s()} void d${i}(s, 0).catch(() => 0); ${s()} }`,
    ])();
  }
  snippet(i) {
    const r = this.r;
    this.i = i; this.ks = []; this.ids = new Set(); this.n = 0;
    const ag = `async function* ag${i}(s: any, k: number): AsyncGenerator<any, any, any> { if (--fuel < 0 || k < 0) return; ${Array.from({ length: 2 + r.below(3) }, () => this.inside(2)).join(" ")} ${r.chance(0.6) ? `return ${this.wait()};` : ""} }`;
    const d = `async function d${i}(s: any, k: number): Promise<any> { if (--fuel < 0 || k < 0) return; ${Array.from({ length: 1 + r.below(3) }, () => this.driving(2)).join(" ")} }`;
    const sync = `function* sync${i}(s: any): Generator<any> { yield ${this.wait()}; ${this.see()}; yield ${this.val()}; }`;
    // (what it gives is not waited for by `for await` and `yield*`: a promise is a value of its own)
    const own = `function own${i}(s: any, v: any): any { let n = 0; return { [Symbol.asyncIterator]: () => ({ next: async (x: any): Promise<any> => { ${this.see("x")}; return { value: n++ ? ${this.wait(false)} : v, done: n > 2 }; }, return: async (x: any): Promise<any> => { ${this.see("x")}; return { value: ${this.val()}, done: true }; }${r.chance(0.5) ? `, throw: async (x: any): Promise<any> => { ${this.see("x")}; return { value: ${this.val()}, done: ${r.chance(0.5)} }; }` : ""} }) }; }`;
    const th = `class Th${i} { v: any; constructor(v: any) { this.v = v; } then(ok: (v: any) => void, no: (e: any) => void): void { ${this.see("this.v")}; if (${this.bit()}) no(this.v); else ok(this.v); } }`;
    const start = `const s: any = { e: ${this.good()} };`;
    const steps = Array.from({ length: 2 + r.below(3) }, () => this.outside()).join(" ");
    const text = `${ag}\n${d}\n${sync}\n${own}\n${th}\nfunction s${i}(n: number): any { if (--fuel < 0 || n < 0) return; ${start} ${steps} ${this.see("s.e")}; }`;
    return { text: `${this.ks.map((b, k) => `class K${i}_${k} extends ${b} { } `).join("")}\n${text}`, call: `for (let q = 0; q < 4; q++) { fuel = 40; try { s${i}(q); } catch { } }`, ids: this.ids };
  }
}
