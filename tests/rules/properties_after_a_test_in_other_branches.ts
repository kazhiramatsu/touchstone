// A property is read anew from what stands there in each branch: what one branch has let through is not seen in another.
class A { kind = 1; n: string | undefined = "a"; }
class B { kind = 2; n: number | undefined = 1; }
function f(x: A | B): string {
  switch (x.kind) {
    case 1: if (x instanceof A) { if (x.n === undefined) return "u"; const s: string = x.n; return s; } break;
    case 2: if (x instanceof B) { if (!(x.n === undefined)) { const n: number = x.n; return String(n); } } break;
  }
  return "";
}
class P { q: A | B; constructor(q: A | B) { this.q = q; } }
function g(p: P): string | undefined {
  if (p.q instanceof B) { if (p.q.n) { const m: number = p.q.n; return String(m); } return "n"; }
  if (p.q.n) { const t: string = p.q.n; return t; }
  return undefined;
}
console.log(f(new A()), f(new B()), g(new P(new A())), g(new P(new B())), typeof f);
export {};
