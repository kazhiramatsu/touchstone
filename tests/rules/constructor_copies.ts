// open: 8:3, 9:3, 10:23, 11:22, 11:21, 12:11, 13:34, 17:60, 17:92
// A constructor is looked at once for every class that runs it, and answered for once: what is open for one of the classes
// is open, whichever comes first, and also where it is never reached for another.
class A { a: string = "a"; }
class B { b: string = "b"; }
const show = (x: any): void => { console.log(typeof x); };
class Base {
  proved: A;
  kept: A;
  constructor(x: any, y: A) {
    show(x.b); show((x as A).a); this.kept = x; this.proved = y;
    const held: A = x; show(held === this.kept);
    if (x === undefined) { const never: A = x; show(never); }
  }
}
class First extends Base { constructor() { super(new A(), new A()); } }
class Second extends Base { item: A = new A(); constructor(y: A) { super(new B(), y); show(y.a); } }
class Third extends Base { constructor() { super(undefined as any ?? new A(), new A()); } }
const none = (): Base => new Base(new A(), new A());      // (`Base`'s own copy is never reached)
show(none === undefined); new First(); new Third();
new Second(new A()); (new Second(new B() as any) as any).b;
