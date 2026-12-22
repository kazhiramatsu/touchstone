// open: 4:1, 4:28, 5:1, 7:1, 7:28, 11:72, 11:82, 11:115, 11:121, 11:129, 12:3, 12:130, 12:150, 12:191, 12:197, 13:3, 13:162, 13:207, 18:69, 19:65, 19:82, 20:126, 22:92, 22:125, 23:74, 23:91, 23:99, 23:128, 23:173, 24:182, 25:89, 25:125, 26:149
// An instance that is given another prototype is none of its class any more, and one is none of a class whose prototype, or that
// of a class between the two, has been given another. What it has itself it keeps. Its own class's prototype changes nothing.
class A { a: string = "a"; m(): string { return "m"; } }
class Low extends A { low: string = "l"; }
class Lowest extends Low { lowest: string = "s"; }
class B { b: string = "b"; m(): string { return "other"; } }
let out = "";
const see = (x: any): void => { out += `${x instanceof A ? "A" : ""}${x instanceof B ? "B" : ""}${x?.a ?? "-"} `; };

{ const o: any = new A(); Object.setPrototypeOf(o, B.prototype); const x: A = o, y: B = o; see(x); see(y); out += x.a + x.m() + y.b; }
{ class C { c: any = "c"; } class D extends C { } const d: any = new D(); Object.setPrototypeOf(D.prototype, A.prototype); const x: C = d, y: D = d, z: A = d; see(x); see(y); see(z); out += x.c + z.a; }
{ class C { c: any = "c"; } class D extends C { d: any = "d"; } class E extends D { } const e: any = new E(); (D.prototype as any).__proto__ = { c: "p" }; const x: C = e, y: D = e, z: E = e; see(x); out += x.c + y.d + (z instanceof C) + (z instanceof D); }
// (its own, or that which it inherits from anyway)
{ const o: any = new Low(); Object.setPrototypeOf(o, Low.prototype); Object.setPrototypeOf(Low.prototype, A.prototype); o.__proto__ = Object.getPrototypeOf(o); const x: A = o, y: Low = o; see(x); see(y); }
{ class Own { own: any = "o"; constructor() { Object.setPrototypeOf(this, new.target.prototype); } } class Under extends Own { } const x: Own = new Own(), y: Own = new Under(), z: Under = new Under(); out += x.own + y.own + z.own + (y instanceof Under); }
// one instance of the class is another's prototype, or has none
{ const p: any = new Lowest(), o: any = Object.create(p), x: A = p, y: A = o; see(x); see(y); out += o.lowest; }
{ const o: any = new B(); Object.setPrototypeOf(o, null); const x: B = o; out += x.b + typeof (x as any).m + typeof (x as any).toString; }
{ class C { m(): any { return new B(); } } const c: any = new C(); Object.setPrototypeOf(C.prototype, null); const x: C = c, y: A = c.m(); out += x instanceof C; see(y); }
// what tests say of one so changed, and what stays with one that is not
{ const o: any = new Low(); Object.setPrototypeOf(o, new B()); if (o instanceof A) { const x: A = o; see(x); } else { const x: B = o; see(x); } }
{ const o: any = { __proto__: B.prototype }; if (o instanceof B) { const x: B = o; out += x.m() + x.b; } if ("m" in o) { const x: A = o; see(x); } if (!("b" in o)) { const x: A = o; see(x); } }
{ const o: any = new A(), p: any = new A(); if (o instanceof A) { const x: A = o; see(x); } const before: any = { o }; Object.setPrototypeOf(p, B.prototype); const x: A = before.o, y: A = p; see(x); see(y); }
{ const o: any = { __proto__: { kind: "a", it: new B() } }; if (o.kind === "a") { const x: A = o.it; see(x); } else { const x: A = o.it; see(x); } }
{ const o: any = { it: new A() }; if (o.it instanceof A) { const x: A = o.it; see(x); delete o.it; Object.setPrototypeOf(o, { it: new B() }); const y: A = o.it; see(y); } }
console.log(out);
