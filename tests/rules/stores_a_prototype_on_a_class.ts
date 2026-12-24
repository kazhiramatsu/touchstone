// open: 7:74, 7:75, 8:14, 8:136, 9:165, 10:150, 11:52, 12:37, 14:125
// The `prototype` of a class cannot be written: `C.prototype = v` throws, and what C makes inherits what it did. A function's can.
class A { a: string = "a"; }
class B { b: string = "b"; m(): A { return new B() as any; } }
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : x === undefined ? "." : "o"; };
const tried = (f: () => void): void => { try { f(); } catch (e) { out += (e as Error).name; } };
{ class C1 { m(): any { return new A(); } } tried(() => { (C1 as any).prototype = { m: () => new B() }; }); const x: A = new C1().m(), y: B = (C1.prototype as any).m(); see(x); see(y); }
{ class C2 { m(): any { return new A(); } } const C: any = C2; tried(() => { C["prototype"] = B.prototype; }); tried(() => { C.prototype ??= B.prototype; }); const x: A = new C(), y: A = new C().m(); see(x); see(y); }
{ function F3(this: any): void { this.f = 1; } class C3 { } for (const f of [F3, C3] as any[]) tried(() => { f.prototype = { p: new B() }; }); const x: A = new (F3 as any)().p; see(x); }
{ const o: any = { }; o.prototype = new B(); const x: A = o.prototype; see(x); }
{ class C5 { static { tried(() => { this.prototype = { } as any; }); } } see(new C5()); }
{ tried(() => { (Error as any).prototype = { }; }); tried(() => { (Map as any).prototype = { }; }); see(new Error("e")); }
{ const p: any = new B(); class C7 { static to(v: any): any { return ((this as any).prototype = v); } } tried(() => { const x: A = C7.to(p); see(x); }); }
console.log(out);
