// open: 13:73, 14:71, 15:75, 16:91, 19:65, 21:60
// A test of a property says nothing of an object that finds it in `Object.prototype`.
class A { a = 1; }
class N1 { n1 = 1; }
class N2 { n2 = 1; }
class N3 { n3 = 1; }
class N4 { n4 = 1; }
class S { kept: A | B2 = new A(); }
class B2 { b = 2; }
class S2 { still: A | B3 = new A(); }
class B3 { b = 3; }
const all: any = Object.prototype;
all.there = 1; function f1(x: A | N1): void { if ("there" in x) { const y: A = x as any; console.log(y); } } f1(new N1());
all.sort1 = 1; function f2(x: any): void { if (x.sort1 === 1) { const y: A = x; console.log(y); } } f2(new N2());
all.bits = 5; function f3(x: any): void { if ((x.bits & 4) !== 0) { const y: A = x; console.log(y); } } f3(new N3());
all.counted = 1; const n4: any = new N4(); n4.counted |= 2; if (n4.counted === 3) { const y: A = n4; console.log(y); }
// (what a getter up there does it may do to anything that has been tested)
const s = new S(); Object.defineProperty(all, "runs", { get() { s.kept = new B2(); return 1; }, configurable: true });
if (s.kept instanceof A) { console.log(({} as any).runs); const y: A = s.kept; console.log(y); }
const s2 = new S2(); Object.defineProperty(all, "stores", { set() { s2.still = new B3(); }, configurable: true });
if (s2.still instanceof A) { ({} as any).stores = 1; const y: A = s2.still; console.log(y); }
