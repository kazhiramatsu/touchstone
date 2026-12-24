// open: 9:63, 9:81, 10:57, 10:87, 10:111, 11:56, 11:76, 15:14, 15:64, 15:86, 15:124, 16:50, 16:72, 16:100, 17:50, 17:72, 17:160, 18:50, 18:72, 18:156, 20:51, 20:132, 21:51, 21:134, 22:77, 22:172, 23:51, 23:110, 23:191, 23:203, 24:51, 24:112, 24:185, 26:51, 26:94, 26:104, 26:124, 26:171, 26:178, 26:185, 27:51, 27:75, 27:137, 27:138, 27:195, 28:51, 28:75, 28:141, 28:142, 28:197, 29:51, 29:75, 29:98, 29:144, 29:145, 30:51, 30:75, 30:101, 30:111, 30:195, 30:211, 30:238, 30:245, 32:51, 32:75, 32:173, 33:75, 33:107, 33:139, 33:202, 34:71, 36:51, 36:176, 37:89, 37:113, 37:144, 37:192, 37:208, 37:225, 37:287, 38:104, 38:167
// What a constructor returns, if that is an object, is what `new` gives, and what a derived constructor has for its `this` from
// then on: that gets the fields and the private members of the classes below. A primitive changes nothing.
class A { a: string = "a"; }
class B { b: string = "b"; }
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : x === undefined ? "." : "o"; };
// what `new` gives, for the class itself and for one below that writes no constructor
{ class P1 { constructor() { return new B() as any; } } const x: P1 = new P1(), y: B = new P1() as any; see(x); see(y); }
{ class P2 { constructor() { return new B() as any; } } class C2 extends P2 { } const y: B = new C2() as any, x: A = new C2() as any; see(x); see(y); }
{ class P3 { constructor(o: any) { return o; } } const ok: P3 = new P3(1), no: P3 = new P3(new A()); see(ok); see(no); }
{ class P4 { p: number = 4; constructor() { return "text" as any; } } const x: P4 = new P4(), y: any = new P4(); if (typeof y === "string") { const never: A = y as any; see(never); } see(x); }
{ class P5 { static only: P5 | undefined; n: number = 0; constructor() { if (P5.only) return P5.only; P5.only = this; } } const x: P5 = new P5(), y: P5 = new P5(); y.n = 1; see(x); out += x.n; }
// `this` behind `super(...)`, the value of that, and that of the class above, which keeps its own
{ class P6 { q: P6 = this; constructor(o: any) { return o; } } class C6 extends P6 { constructor(o: any) { super(o); const me: C6 = this; see(me); } } new C6(new B()); }
{ class P7 { constructor(o: any) { return o; } } class C7 extends P7 { constructor(o: any) { const me: C7 = super(o) as any; see(me); } } new C7(new B()); }
{ class P8 { constructor(o: any) { return o; } } class C8 extends P8 { constructor(o: any) { const up = (): any => super(o), me = (): any => this; up(); const x: B = me(); see(x); } } new C8(new B()); }
{ class P9 { constructor(o: any) { return o; } } class C9 extends P9 { constructor(public f: any) { super(f); } } const o: any = new B(); new C9(o); const x: A = o.f; see(x); }
// the fields, one of them without a value
{ class P10 { constructor(o: any) { return o; } } class C10 extends P10 { f: any = new B(); } const o: any = {}; new C10(o); const x: A = o.f; see(x); }
{ class P11 { constructor(o: any) { return o; } } class C11 extends P11 { f: any = this; } const o: any = new B(); new C11(o); const x: A = o.f; see(x); }
{ class Z12 { k: any = 1; } class P12 { constructor(o: any) { return o; } } class C12 extends P12 { k: any; } const o: any = new Z12(); new C12(o); if (o.k !== 1) { const x: A = o; see(x); } }
{ class P13 { constructor(o: any) { return o; } } class C13 extends P13 { get f(): any { return new A(); } } class D13 extends C13 { g: any = new B(); } const o: any = {}; new D13(o); const x: A = o.g, y: A = o.f; see(x); see(y); }
{ class P14 { constructor(o: any) { return o; } } class C14 extends P14 { [Symbol.toStringTag]: any = new B(); constructor(o: any) { super(o); } } const o: any = {}; new C14(o); const x: A = o[Symbol.toStringTag]; see(x); }
// private members, which nobody has but who went through the class
{ class P15 { constructor(o: any) { return o; } } class C15 extends P15 { #x: any = new B(); static of(o: C15): A { return o.#x; } } const o: any = {}; new C15(o); const x: A = C15.of(o); see(x); }
{ class P16 { constructor(o: any) { return o; } } class C16 extends P16 { #m(): any { return new B(); } static of(o: any): any { return (o as C16).#m(); } } const o: any = {}; new C16(o); const x: A = C16.of(o); see(x); }
{ class P17 { constructor(o: any) { return o; } } class C17 extends P17 { get #g(): any { return new B(); } static of(o: any): any { return (o as C17).#g; } } const o: any = {}; new C17(o); const x: A = C17.of(o); see(x); }
{ class P18 { constructor(o: any) { return o; } } class C18 extends P18 { set #s(v: any) { const x: A = v; see(x); } static to(o: any): void { (o as C18).#s = new B(); } } const o: any = {}; new C18(o); C18.to(o); }
{ class P19 { constructor(o: any) { return o; } } class C19 extends P19 { get #t(): any { const o = this.now; this.now = new B(); return o; } now: any = new A(); static of(o: any): void { const c: C19 = o; if (c.#t instanceof A) { const x: A = c.#t; see(x); } } } const o: any = {}; new C19(o); C19.of(o); }
// a constructor that returns behind another, and one that returns for the class above
{ class P20 { constructor(o: any) { return o; } } class C20 extends P20 { constructor(o: any) { super(o); return { own: this } as any; } } const x: any = new C20(new B()), y: A = x.own; see(y); }
{ class P21 { made: any = new.target; constructor(o: any) { return o; } } class C21 extends P21 { t: any; constructor(o: any) { super(o); this.t = new.target; } } const o: any = { }; new C21(o); const x: A = new o.t({ t: 1 }); see(x); out += o.t === C21; }
{ class P22 { constructor(o: any) { return o; } } const C: any = P22, x: P22 = Reflect.construct(C, [new B()]); see(x); }
// what a test has said does not hold behind such a `new`
{ class P23 { constructor(o: any) { return o; } } class C23 extends P23 { f: any = new B(); } const o: { f?: any } = { f: new A() }; if (o.f instanceof A) { new C23(o); const x: A = o.f; see(x); } }
{ class P24 { constructor(o: any) { return o; } } const h: { v: any } = { v: new A() }; class C24 extends P24 { get #g(): number { return 1; } set #g(_v: number) { h.v = new B(); } static of(o: C24): void { o.#g |= 2; const x: A = h.v; see(x); } } const o: any = {}; new C24(o); C24.of(o); }
{ class Z25 { static make(): any { return new B(); } } class P25 { constructor(o: any) { return o; } } class C25 extends P25 { static make(): any { return new A(); } constructor(o: any) { super(o); const T: any = new.target, x: A = T.make(); see(x); } } new C25(new Z25()); Z25.make(); }
console.log(out);
