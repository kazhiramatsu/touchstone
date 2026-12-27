// open: 9:79, 17:92
// Two methods come to the same store, and which of them runs only the object says: the one that never runs does not speak for the other.
class A { t = "a"; }
const out: any[] = [];
class X { k: any = new A(); }
function wipe(o: any): void { o.k = undefined; }
class P { m(o: any): void { wipe(o); } }
class Q { m(o: any): void { wipe(o); } }
function direct(x: any, o: any): void { if (o.k instanceof A) { x.m(o); const q: A = o.k; out.push(q); } }
direct(new Q(), new X()); new P();
class Y { h: any = new A(); }
function strip(o: any): void { o.h = undefined; }
class S { n(o: any): void { strip(o); } }
class T { n(o: any): void { strip(o); } }
class Via { go(x: any, o: any): void { x.n(o); } }
class Still { go(_x: any, _o: any): void { } }
function further(v: any, x: any, o: any): void { if (o.h instanceof A) { v.go(x, o); const q: A = o.h; out.push(q); } }
further(new Via(), new T(), new Y()); new S(); new Still();
// (where neither runs that comes to it, it is as it was)
class Z { g: any = new A(); }
function clear(o: any): void { o.g = undefined; }
class U { r(o: any): void { clear(o); } }
class V { r(o: any): void { clear(o); } }
class W { r(_o: any): void { } }
function neither(x: any, o: any): void { if (o.g instanceof A) { x.r(o); const q: A = o.g; out.push(q); } }
neither(new W(), new Z()); new U(); new V();
