// open: 7:14, 7:116, 9:7, 9:15, 10:7, 10:15, 12:54, 12:87, 12:114, 12:122, 12:123, 13:23, 15:37
// The names stay where something else is put under one, and where one may be missing in what comes behind.
class B { b = 2; }
class C { c = 3; }
interface O { x: B; y: C }
const base: O = { x: new B(), y: new C() };
const over = (o: { x?: B }): O => ({ ...base, ...o }), under = (o: { x: B }): O => ({ y: new C(), ...o }), wrong = (o: any): O => ({ ...base, ...o }), put = (x: B): O => ({ ...base, x });
console.log(over({}).x.b, over({ x: new B() }).y.c, under(base).x.b, put(new B()).x.b);
const w1: B = wrong({ x: new C() }).x, w2: C = wrong({}).y; console.log(w1, w2.c);
const o1: B = over({ x: undefined }).x; console.log(o1);
// (a name that is worked out may be any, and what is taken away there is gone)
const key: "x" | "y" = Date.now() > 0 ? "x" : "y", { [key]: some, ...others } = base, k1: B = (others as any).x, k2: C = (others as O).y;
console.log(some, k1, k2.c);
// (nor is what has a name of its own in the pattern)
const { x: apart, ...left } = base, k3: B = (left as any).x, k4: C = left.y; console.log(apart.b, k3, k4.c);
