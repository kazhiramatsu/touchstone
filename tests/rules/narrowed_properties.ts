// open: 20:1, 21:1, 22:1, 24:1, 25:96, 25:127, 26:1, 27:1, 28:73, 29:1, 30:1, 31:129, 34:30, 36:13, 36:13
// What a test has let through of a property is what is read of it behind, where nothing can have changed it since.
class A { kind: number = 1; text: string = "a"; next: any = undefined; }
class B { kind: number = 2; b: string = "b"; }
class S {
  e: A | B; list: (A | B)[];
  constructor(e: A | B) { this.e = e; this.list = [e, new B()]; }
  swap(): number { this.e = new B(); return 1; }
  get g(): A | B { return this.e; }
}
const isA = (x: A | B): x is A => x.kind === 1, quiet = (s: S): boolean => s.e.kind === 1, loud = (s: S): boolean => { s.swap(); return true; };
// what is tested is what is read
function f1(s: S): A | undefined { if (s.e instanceof A) return s.e; return undefined; }
function f2(s: S): A | undefined { if (s.e.kind === 1) { const n = 1; void n; return s.e as A; } return undefined; }
function f3(s: S): A | undefined { return isA(s.e) ? s.e : undefined; }
function f4(s: S): A | undefined { if (!(s.list[0] instanceof A)) return undefined; return s.list[0]; }
function f5(s: S): A | undefined { switch (s.e.kind) { case 2: s.swap(); break; case 1: return s.e as A; } return undefined; }
function f6(s: S): A | undefined { if (quiet(s) && s.e instanceof A && quiet(s)) return s.e; return undefined; }
// and something may have run in between
function g1(s: S): A | undefined { if (s.e instanceof A) { s.swap(); return s.e as any; } return undefined; }
function g2(s: S): A | undefined { if (s.e instanceof A && loud(s)) return s.e as any; return undefined; }
function g3(s: S): A | undefined { if (s.e instanceof A && s.swap() === 1 && s.e instanceof B) return s.e as any; return undefined; }
const other = new B();
function g4(s: S, t: S): A | undefined { if (s.e instanceof A) { t.e = other; return s.e as any; } return undefined; }
function g5(s: S): A | undefined { if (s.e instanceof A) { for (let i = 0; i < 2; i++) { const x: A = s.e as any; console.log(x.text); s.swap(); } } return undefined; }
function g6(s: S): A | undefined { if (s.list[0] instanceof A) { s.list.unshift(new B()); return s.list[0] as any; } return undefined; }
function g7(s: S): A | undefined { const { e } = s; if (e.kind === 1) { s.swap(); } const k = s.e.kind; s.swap(); if (k === 1) return s.e as any; return undefined; }
function g8(s: S): (() => A) | undefined { if (s.e instanceof A) return () => s.e as any; return undefined; }
function g9(s: S): A | undefined { if (s.g instanceof A) { return s.g as any; } return undefined; }
function g10(s: S): A | undefined { switch (s.e.kind) { case 1: s.swap(); case 3: return s.e as any; } return undefined; }
for (const f of [f1, f2, f3, f4, f5, f6, g1, g2, g3, g5, g6, g7, g9, g10]) for (const e of [new A(), new B()]) { const r: any = f(new S(e)); console.log(f.name, r === undefined ? "nothing" : r.text); }
const one = new S(new A());
console.log((g4(one, one) as any).text, f1(one));
const late = new S(new A()), later = g8(late)!;
late.swap();
console.log(later().text);
