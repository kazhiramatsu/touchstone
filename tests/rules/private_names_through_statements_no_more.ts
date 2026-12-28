// open: 8:72, 9:63, 10:76, 11:50, 12:63, 13:83, 14:77, 15:62
// The class changes it: under another variable, in a method or a setter that is called, or behind an `await`. And a getter says what it likes.
let i = 0;
class C {
  #n: number | undefined = 1; #o: { t?: number } = { t: 1 }; static #s: number | undefined = 1; #x: number | undefined = 1;
  get #g(): number | undefined { return i++ % 2 ? undefined : 1; } get #h(): number | undefined { return this.#x; } set #h(_: number | undefined) { this.#x = undefined; }
  drop(): void { this.#n = undefined; } static drop(c: C): void { c.#n = undefined; } static go(): void { this.#s = undefined; }
  a(o: C): void { if (this.#n !== undefined) { o.#n = undefined; const n: number = this.#n; console.log(n); } }
  b(): void { if (this.#n !== undefined) { this.drop(); const n: number = this.#n; console.log(n); } }
  c(f: (c: C) => void): void { if (this.#n !== undefined) { f(this); const n: number = this.#n; console.log(n); } }
  d(): void { if (this.#g !== undefined) { const n: number = this.#g; console.log(n); } }
  e(): void { if (this.#h !== undefined) { this.#h = 1; const n: number = this.#h; console.log(n); } }
  f(): void { const o = this.#o; if (this.#o.t !== undefined) { delete o.t; const n: number = this.#o.t; console.log(n); } }
  async g(): Promise<void> { if (this.#n !== undefined) { await null; const n: number = this.#n; console.log(n); } }
  static h(): void { if (C.#s !== undefined) { C.go(); const n: number = C.#s; console.log(n); } }
}
{ const c = new C(); c.a(c); } new C().b(); new C().c(C.drop); new C().d(); new C().e(); new C().f(); { const c = new C(); c.g(); c.drop(); } C.h();
export {};
