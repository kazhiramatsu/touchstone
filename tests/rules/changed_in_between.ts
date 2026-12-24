// open: 10:22, 10:105, 10:119, 11:22, 11:105, 11:117, 12:167, 13:213, 14:145, 15:151, 16:99, 17:193, 18:40, 19:88, 20:101, 21:141, 21:169, 21:176, 22:208, 23:156, 24:151, 25:73, 25:141, 26:96, 27:217, 27:284, 28:13, 28:39, 28:166, 28:273, 28:340, 29:172, 29:244, 30:140, 31:178, 32:215, 32:282, 33:157, 34:150, 36:107, 37:127, 38:199, 39:138, 40:186, 42:53, 43:46, 43:54, 43:76, 43:79, 43:113, 43:118, 43:129
// Between a test of a property and the next read of it something else may have been stored there: by whatever runs the
// program's code without a call that anybody sees. (Most of these a reader has found.)
class A { a: string = "a"; }
class B { b: string = "b"; }
class S { e: any = new A(); }
const said = (x: any): string => (x instanceof A ? "A" : x instanceof B ? "B" : String(x));
/** An object that stores a B in `s.e` as soon as anybody asks it for its text. */
const asked = (s: S): any => ({ toString(): string { s.e = new B(); return "k"; } });
{ const s = new S(), g = { get k(): number { s.e = new B(); return 1; } }; if (s.e instanceof A) { void g["k"]; const x: A = s.e; console.log(said(x)); } }
{ const s = new S(), g = { get 0(): number { s.e = new B(); return 1; } }; if (s.e instanceof A) { void g[0]; const x: A = s.e; console.log(said(x)); } }
{ const s = new S(); class E extends Error { get name(): string { s.e = new B(); return "E"; } } const err = new E("x"); if (s.e instanceof A) { void `${err}`; const x: A = s.e; console.log(said(x)); } }
{ const s = new S(); class E extends Error { get message(): string { s.e = new B(); return "E"; } } const err = new E(); s.e = new A(); if (s.e instanceof A) { void err.stack; const x: A | B = s.e; void x; const y: A = s.e; console.log(typeof y); } }
{ const s = new S(), it = new Set([1]).values().map((v) => { s.e = new B(); return v; }); if (s.e instanceof A) { for (const _ of it) { } const x: A = s.e; console.log(said(x)); } }
{ const s = new S(), o: any = { get k(): number { s.e = new B(); return 1; }, y: undefined }; if (s.e instanceof A) { const { k, y = s.e } = o; const x: A = y; console.log(k, said(x)); } }
{ const s = new S(); let y: any; if (s.e instanceof A) { [s.e, y = s.e] = [new B()] as any; const x: A = y; console.log(said(x)); } }
{ const s = new S(); const it: any = { [Symbol.iterator]() { s.e = new B(); return { next: () => ({ done: true, value: undefined }) }; } }; if (s.e instanceof A) { const [y = s.e] = it; const x: A = y; console.log(said(x)); } }
{ const s = new S(), o = asked(s); let x: A | undefined; const keep = (y: any): string => { x = y; return "."; }; if (s.e instanceof A) { void `${o}${keep(s.e)}`; console.log(said(x)); } }
{ const s = new S(), o = asked(s); if (s.e instanceof A) { const r = { [o]: 1 }; const x: A = s.e; console.log(r.k, said(x)); } }
{ const s = new S(), o = asked(s), r: any = { k: 2 }; if (s.e instanceof A) { const k = r[o]; const x: A = s.e; console.log(k, said(x)); } }
{ const one = new S(), two = new S(); two.e = new B(); let n = 0; class T { get g(): S { return n++ ? two : one; } } const t = new T(); if (t.g.e instanceof A) { const x: A = t.g.e; console.log(said(x)); } }
{ const s = new S(); function f(n: number): void { if (n > 0) g(n); s.e = new B(); } function g(n: number): void { if (n > 9) f(0); else f(n - 1); } g(20); s.e = new A(); if (s.e instanceof A) { g(1); const x: A = s.e; console.log(said(x)); } }
{ const s = new S(), o: any = {}, k = "to" + "String"; for (o[k] of [() => { s.e = new B(); return "k"; }]) { } if (s.e instanceof A) { void `${o}`; const x: A = s.e; console.log(said(x)); } }
{ const s = new S(), o: any = Object.fromEntries([["value" + "Of", () => { s.e = new B(); return 1; }]]); if (s.e instanceof A) { void (o + 1); const x: A = s.e; console.log(said(x)); } }
{ const s = new S(), bytes = new Uint8Array(1); if (s.e instanceof A) { bytes[0] = { valueOf() { s.e = new B(); return 1; } } as any; const x: A = s.e; console.log(said(x)); } }
{ const s = new S(), o = asked(s); if (s.e instanceof A) { process.env.TOUCHSTONE_X = o; const x: A = s.e; console.log(said(x)); } }
{ class K { kind: number; constructor(kind: number) { this.kind = kind; } } class One { kind: number = 1; } const xs: any[] = []; let k = new K(0); if (xs.length === 0) { xs[0] = 5; k = new K(xs.length); } const f = (n: any): One | undefined => (n.kind === 1 ? n : undefined); const x: One | undefined = f(k); console.log(said(x) === String(x)); }
{ class K { kind: number; constructor(kind: number) { this.kind = kind; } } class One { kind: number = 1; } const words = new Uint16Array(1), bytes = new Uint8Array(words.buffer); let k = new K(0); if (bytes[1] === 0) { words[0] = 0x101; k = new K(bytes[1]!); } const f = (n: any): One | undefined => (n.kind === 1 ? n : undefined); const x: One | undefined = f(k); console.log(said(x) === String(x)); }
{ const s: any = new S(); let n = 0; class Tag { constructor() { s.e = this; } get k(): number { if (n++) s.e = new B(); return 1; } } new Tag(); if (s.e.k === 1) { const x: Tag = s.e; console.log(x instanceof Tag); } if (s.e.k === 1) { const x: Tag = s.e; console.log(x instanceof Tag); } }
{ const s = new S(), other = new B(), seen: any[] = []; for (let i = 0; i < 1 && s.e instanceof A; seen.push(s.e), i++) s.e = other; const x: A = seen[0]; console.log(said(x)); }
{ const s = new S(), other = new B(), seen: any[] = []; for (let i = 0; i < 2; i++) { if (s.e instanceof A) do { seen.push(s.e); s.e = other; } while (seen.length < 2); } const x: A = seen[1]; console.log(said(x)); }
{ const o: any = { kind: 1 }; class K { kind: any; constructor(kind: any) { this.kind = kind; } } class Two { kind: number = 2; } let k = new K(1); if (o.kind === 1) { delete o.kind; k = new K(o.kind); } const f = (n: any): Two | undefined => (n.kind !== 1 ? n : undefined); const x: Two | undefined = f(k); console.log(x === (k as any)); }
{ const s = new S(), other = new B(); class Q { set loud(x: number) { s.e = other; void x; } } const q = new Q(); if (s.e instanceof A) { q.loud = 1; const x: A = s.e; console.log(said(x)); } }
{ const s = new S(), other = new B(), store = (): void => { s.e = other; }, twice = (): void => { store(); }; if (s.e instanceof A) { twice(); const x: A = s.e; console.log(said(x)); } }
{ const s = new S(), other = new B(), loud = (o: any): string => `${o}`; if (s.e instanceof A) { loud("a"); const x: A = s.e; console.log(said(x)); } void other; }
{ const s = new S(), louder = (o: any): string => `${o}`; if (s.e instanceof A) { louder(asked(s)); const x: A = s.e; console.log(said(x)); } }
{ const s = new S(), other = new B(); let f = (): void => { }; f = () => { s.e = other; }; if (s.e instanceof A) { f(); const x: A = s.e; console.log(said(x)); } }
{ const s = new S(); let y: any; const it: any = { [Symbol.iterator]() { s.e = new B(); return { next: () => ({ done: true, value: undefined }) }; } }; if (s.e instanceof A) { [y = s.e] = it; const x: A = y; console.log(said(x)); } }
{ const s = new S(), other = new B(), xs: any = [1]; if (s.e instanceof A) { xs.length = { valueOf() { s.e = other; return 0; } }; const x: A = s.e; console.log(said(x)); } }
{ const s = new S(), it: any = new Set([1]).values(); it.next = () => { s.e = new B(); return { done: true, value: undefined }; }; if (s.e instanceof A) { for (const _ of it) { } const x: A = s.e; console.log(said(x)); } }
// what stores nothing there leaves it: a text or a number that is put together, an array or a `Map`, another property, a getter
{ const s = new S(), m = new Map<string, number>(), xs: number[] = []; let log = ""; const note = (k: string): void => { log += k; m.set(k, log.length); }; class Q { n: number = 1; get quiet(): number { return this.n; } } const q = new Q();
  if (s.e instanceof A) { note(`${m.size}`); xs.push(q.quiet); for (const [k, v] of m) log += k + v; for (const n of xs) log += n.toFixed(0); q.n = log.length; const x: A = s.e; console.log(said(x), x.a); } }
// in part: 19:66, 19:112, 25:22, 25:73, 28:115, 28:143, 28:166, 28:203, 28:221, 28:249
