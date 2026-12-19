// open: 7:2, 8:7, 9:2, 10:2
// A cast on the left says what may be stored there. The parts of a target are evaluated once, though it is read and written.
class A { a: string = "a"; }
class B { b: string = "b"; }
const wrong: any = new B(), right: any = new A(), o: any = {};
let slot: unknown, count: number = 0; const next = (): any => { count++; return o; };
(slot as A) = wrong;
for ((slot as A) of [wrong]) void 0;
(o.x as A) ??= wrong;
(<A>o["y"]) = wrong;
(slot as A) = right; (slot as any) = wrong;
next().n ??= 1; next().n += 1; next()["n"]++; next()[0] ||= 2;
((((o.p ??= {}).q ??= {}).r ??= {}).s ??= {}).t = count;
console.log(o.n, o[0], o.p.q.r.s.t);
