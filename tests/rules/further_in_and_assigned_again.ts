// open: 9:101, 10:87, 11:106, 12:93
// What a test says of a part of a part (`o.a.b`) holds as long as `o` is the same: until it is assigned, which the next round of a loop
// has behind it, and the test itself, and the switch whose `case` does it.
class A { t = "a"; }
class B { b = 1; }
class In { b: any; constructor(b: any) { this.b = b; } }
class Out { a: In; constructor(b: any) { this.a = new In(b); } }
const out: any[] = [];
function inARound(o: any, p: any): void { if (o.a.b instanceof A) { for (const k of [1, 2]) { const q: A = o.a.b; out.push(q, k); o = p; } } }
function inTheTest(o: any, p: any): void { if (o.a.b instanceof A && (o = p)) { const q: A = o.a.b; out.push(q); } }
function byACase(o: any, p: any, k: any): void { if (o.a.b instanceof A) { switch (k) { default: { const q: A = o.a.b; out.push(q); break; } case (o = p, 1): break; } } }
function byItsOwnCase(o: any, p: any): void { switch (o.a.b.t) { case (o = p, "a"): { const q: A = o.a.b; out.push(q); } } }
function itself(o: any, p: any): void { if (o.a.b instanceof A) { const q: A = o.a.b; out.push(q); o = p; } }
for (const f of [inARound, inTheTest, byItsOwnCase, itself]) f(new Out(new A()), new Out(new B()));
byACase(new Out(new A()), new Out(new B()), 2);
