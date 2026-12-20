// Promises and async functions: what `await`, `then`, `catch` and `finally` give on, thenables, what is rejected and caught,
// and a property that is tested on one side of an `await` or of a call of an async function and read on the other.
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
  /** Something to settle a promise with, or to give back. */
  val() { const r = this.r; return r.pick([() => this.good(), () => this.bad(), () => this.good(), () => "s.e", () => "undefined", () => "1", () => `(s.e = ${this.bad()})`])(); }
  /** What can be waited for: a promise, a thenable or anything else. */
  wait(d = 1) {
    const r = this.r, i = this.i, v = () => this.val(), p = () => (d > 0 ? this.wait(d - 1) : `Promise.resolve(${v()})`);
    return r.pick([
      () => `Promise.resolve(${v()})`, () => `Promise.resolve(${v()})`, () => `Promise.reject(${v()})`, () => `new Promise<any>((ok) => ok(${v()}))`, () => `new Promise<any>((_ok, no) => no(${v()}))`,
      () => `new Promise<any>((ok) => setTimeout(() => ok(${v()}), 0))`, () => `h${i}(s)`, () => `h${i}(s)`, () => `new Th${i}(${v()})`, () => v(), () => `{ then: ${v()} }`,
      () => `(${p()}).then((x: any) => (${this.see("x")}, ${v()}))`, () => `(${p()}).then(() => ${p()})`, () => `(${p()}).catch((e: any) => (${this.see("e")}, e))`, () => `(${p()}).finally(() => ${v()})`,
      () => `(${p()}).then(undefined, (e: any) => e)`, () => `Promise.all([${p()}, ${v()}])`, () => `Promise.race([${p()}, ${p()}])`, () => `Promise.allSettled([${p()}])`, () => `Promise.any([${p()}, ${p()}])`,
      () => `Promise.try(() => ${v()})`, () => `(async (): Promise<any> => ${v()})()`, () => `(async (): Promise<any> => { await 0; return ${p()}; })()`,
    ])();
  }
  /** A statement of an async function. */
  inside(d) {
    const r = this.r, s = (e) => `${this.see(e)};`, b = () => `{ ${this.inside(d - 1)} ${r.chance(0.5) ? this.inside(d - 1) : ""} }`, v = `y${this.n++}`;
    return r.pick([
      () => `${s(`await ${this.wait()}`)}`, () => `const ${v} = await ${this.wait()}; ${s(v)}`, () => `${s()} await ${this.wait()}; ${s()}`, () => `await 0; ${s()}`,
      () => `s.e = ${this.val()};`, () => `s.e = ${this.bad()};`, () => `${s()}`, () => `void (${this.wait()}).then((x: any) => { ${s("x")} s.e = ${this.bad()}; }, () => 0);`,
      () => `queueMicrotask(() => { s.e = ${this.bad()}; });`, () => `try { ${s(`await ${this.wait()}`)} } catch (${v}) { ${s(v)} }`,
      ...(d > 0 ? [
        () => `if (${this.test()}) { ${s()} await ${this.wait()}; ${s()} }`, () => `if (${this.test()}) { ${s()} ${this.inside(d - 1)} ${s()} }`, () => `if (${this.test()}) { ${s()} await h${this.i}(s); ${s()} }`,
        () => `if (!(${this.test()})) return ${this.wait()}; ${s()} ${this.inside(d - 1)} ${s()}`, () => `if (${this.bit()}) return ${this.wait()};`,
        () => `try ${b()} catch (${v}) { ${s(v)} ${s()} } finally { ${s()} }`, () => `for (let ${v} = 0; ${v} < 2; ${v}++) { if (--fuel < 0) return; ${this.inside(d - 1)} }`,
        () => `while (${this.test()}) { if (--fuel < 0) return; ${s()} ${this.inside(d - 1)} ${s()} }`,
      ] : []),
    ])();
  }
  /** A statement of the function that calls them, which waits for nothing. */
  outside(d) {
    const r = this.r, i = this.i, s = (e) => `${this.see(e)};`, v = `v${this.n++}`;
    return r.pick([
      () => `const ${v}: any = g${i}(s, ${r.below(3)}); void ${v}.then((x: any) => { ${s("x")} }, (e: any) => { ${s("e")} });`, () => `void (${this.wait()}).then((x: any) => { ${s("x")} }, (e: any) => { ${s("e")} });`,
      () => `s.e = ${this.val()};`, () => `${s()}`, () => `void g${i}(s, 0).catch(() => 0);`,
      ...(d > 0 ? [
        () => `if (${this.test()}) { ${s()} void g${i}(s, ${r.below(2)}).catch(() => 0); ${s()} }`, () => `if (${this.test()}) { ${s()} void h${i}(s).catch(() => 0); ${s()} }`,
        () => `if (${this.test()}) { ${s()} void (${this.wait()}).then(() => { s.e = ${this.bad()}; }, () => 0); ${s()} }`, () => `if (${this.test()}) { ${s()} ${this.outside(d - 1)} ${s()} }`,
        () => `try { ${this.outside(d - 1)} } finally { ${s()} }`,
      ] : []),
    ])();
  }
  snippet(i) {
    const r = this.r;
    this.i = i; this.ks = []; this.ids = new Set(); this.n = 0;
    const body = (k) => Array.from({ length: k }, () => this.inside(2)).join(" ");
    const g = `async function g${i}(s: any, k: number): Promise<any> { if (--fuel < 0 || k < 0) return; ${body(2 + r.below(3))} ${r.chance(0.6) ? `return ${this.wait()};` : ""} }`;
    const h = `async function h${i}(s: any): Promise<any> { if (--fuel < 0) return; ${body(1 + r.below(2))} ${r.chance(0.6) ? `return ${this.val()};` : ""} }`;
    const th = `class Th${i} { v: any; constructor(v: any) { this.v = v; } then(ok: any, no: any): void { ${this.see("this.v")}; if (${this.bit()}) no(this.v); else ok(this.v); } }`;
    const start = `const s: any = { e: ${this.good()} };`;
    const steps = Array.from({ length: 3 + r.below(4) }, () => this.outside(2)).join(" ");
    const text = `${g}\n${h}\n${th}\nfunction s${i}(n: number): any { if (--fuel < 0 || n < 0) return; ${start} ${steps} ${this.see("s.e")}; }`;
    return { text: `${this.ks.map((b, k) => `class K${i}_${k} extends ${b} { } `).join("")}\n${text}`, call: `for (let q = 0; q < 4; q++) { fuel = 40; try { s${i}(q); } catch { } }`, ids: this.ids };
  }
}
