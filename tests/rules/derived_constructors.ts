// open: 4:21, 4:42, 4:64, 5:21, 5:139, 5:140, 6:21, 7:21, 13:28, 13:29, 13:46, 13:47, 13:64, 13:65, 13:65, 13:66
// What a derived constructor does before, in and after `super(...)`, with parameter properties and without.
class P { id = 0; constructor(readonly name: string) { this.made(); } made(): void { } }
class A extends P { a = "a"; constructor(readonly own: string, readonly other: P) { super(own + "!"); this.a = own; } }
class B extends P { b = "b"; constructor(b?: string) { const n = b ?? "none"; super(n); if (b) this.b = b; } made(): void { out += String((this as unknown as A).own); } }
class C extends A { c = "c"; constructor() { super("c", new B()); } }
class D extends A { d: () => P; constructor() { super("d", new C()); this.d = () => same(this); } }
class E extends P { constructor(readonly more: any) { (super("e")); } }
class F extends P { constructor(x: any) { if (x) super("f"); else { const y = x; super(String(y)); } out += typeof this.name; } }
const same = (x: P): P => x;
let out = "";
const d = new D(); out += new E(1).more; void new F(1); void new F(0);
console.log(d.name, d.own, (d.other as C).c, (d.other as A).a, ((d.other as C).other as B).b, (d.d() as D).a, out);
