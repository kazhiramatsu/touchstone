// open: 22:3, 22:24, 22:78, 22:104, 24:80, 25:3, 25:31, 25:57, 25:72, 25:112, 26:3, 26:31, 26:83, 26:98, 26:126, 27:3, 27:26, 27:106, 27:132, 28:3, 28:34, 28:88, 28:114, 29:113, 29:127, 29:155, 32:13, 32:69, 32:98, 32:127, 32:156, 33:64, 33:71, 33:78, 35:138, 35:164, 38:82, 38:105
// What a loop, or a function that a method of the list is given, reads of a property by the names that have just been listed of it: what that keeps
// itself, as long as nothing in between has put another thing there, or has taken something out of it.
class A { constructor(readonly n: number) { } f(): string { return String(this.n); } }
type All = Record<string, A>;
class Steady {
  constructor(private readonly all: All) { }
  loop(): string { let s = ""; for (const k of Object.keys(this.all)) s += this.all[k]!.f(); return s; }
  within(): string { let s = ""; for (const k in this.all) s += this.all[k]!.f(); return s; }
  map(): string[] { return Object.keys(this.all).map((k) => this.all[k]!.f()); }
  sorted(): string[] { return Object.keys(this.all).sort().map((k) => this.all[k]!.f()); }
  some(): string[] { const out: string[] = []; for (const k of Object.keys(this.all).filter((k) => k !== "b")) out.push(this.all[k]!.f()); return out; }
}
const steady = new Steady({ a: new A(1), b: new A(2) });
console.log(steady.loop(), steady.within(), steady.map(), steady.sorted(), steady.some(), new Steady({ c: new A(3) }).loop());
const of: { in: All } = { in: { a: new A(4) } };
for (const k of Object.keys(of.in)) { const s: string = of.in[k]!.f(); console.log(s); }
const tried = (f: () => unknown): void => { try { console.log(f()); } catch { console.log("throws"); } };
// something else is put there in the round before, by whoever does it
class Put {
  constructor(private all: All) { }
  here(): number { let n = 0; for (const k of Object.keys(this.all)) { const a: A = this.all[k]!; n += a.n; this.all = {}; } return n; }
  put(): number { this.all = {}; return 1; }
  called(): number { let n = 0; for (const k of Object.keys(this.all)) { const a: A = this.all[k]!; n += this.put(); void a; } return n; }
  mapped(): number[] { return Object.keys(this.all).map((k) => { const a: A = this.all[k]!; this.put(); return a.n; }); }
  before(): number[] { return Object.keys(this.all).filter((k) => this.put()).map((k) => { const a: A = this.all[k]!; return a.n; }); }
  listed(): number { let n = 0; for (const k of Object.keys(this.all).filter((k) => this.put())) { const a: A = this.all[k]!; n += a.n; } return n; }
  named(k: string): number { let n = 0; for (const j of Object.keys(this.all)) { const a: A = this.all[j]!; n += a.n; (this as any)[k] = {}; } return n; }
  later(): (() => number)[] { const out: (() => number)[] = []; for (const k of Object.keys(this.all)) out.push(() => { const a: A = this.all[k]!; return a.n; }); return out; }
}
const put = (): Put => new Put({ a: new A(5), b: new A(6) });
tried(() => put().here()); tried(() => put().called()); tried(() => put().mapped()); tried(() => put().before()); tried(() => put().listed()); tried(() => put().named("all"));
tried(() => { const p = put(), fs = p.later(); p.put(); return fs.map((f) => f()); });
// and what is listed is not what is read
class Two { constructor(private one: All, private two: All) { } go(): number { let n = 0; for (const k of Object.keys(this.one)) { const a: A = this.two[k]!; n += a.n; } return n; } }
tried(() => new Two({ a: new A(8) }, {}).go());
const empty: { in: All } = { in: {} };
tried(() => { let n = 0; for (const k of Object.keys(of.in)) { const of = empty, a: A = of.in[k]!; n += a.n; } return n; });
export {};
