// open: 8:3, 9:3, 26:10, 26:42, 10:23, 11:22, 11:21, 12:11, 13:34, 17:60, 17:92, 22:40, 25:27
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
// the same value in two of them, another value, and one that only here comes by no goal on its way
class Fourth extends Base { constructor() { super(new B(), new B() as any); } }
class Fifth extends Base { constructor() { super("text", new A()); } }
class Sixth extends Base { constructor(y: A) { super(new A(), y); } }
new Fourth(); new Fifth(); new Sixth(new B() as any);
// open in two copies, for another reason in each
class Typed { constructor(x: A) { show(x); } } class Left extends Typed { } class Right extends Typed { }
new Left(new B() as any as A); new Right("text" as any as A);
const none = (): Base => new Base(new A(), new A());      // (`Base`'s own copy is never reached)
show(none === undefined); new First(); new Third();
new Second(new A()); (new Second(new B() as any) as any).b;

/* told:
the program: 35 goals, 21 proved, 1 never reached, 13 open

  10:23  the parameter `y` has to be A
      it can be B
        made 29:34, `y` 17:60
      and so is open: the field `Base.proved` 8:3

  11:22  the cast `x as A` has to be A
      it can be B
        made 17:74, `x` 10:15
      it can be "text"
        made 21:50, `x` 10:15
      and so is open: the object of `.a` 11:21

  17:60  the parameter `y` has to be A
      it can be B
        made 29:34
      and so is open: the object of `.a` 17:92

  9:3  the field `Base.kept` has to be A
      it can be B
        made 20:51, `x` 10:15, kept in .kept 9:3
      it can be "text"
        made 21:50, `x` 10:15, kept in .kept 9:3

  26:10  the cast `new B() as any as A` has to be A
      it can be B
        made 26:10

  26:42  the cast `"text" as any as A` has to be A
      it can be "text"
        made 26:42

  12:11  the variable `held` has to be A
      it can be B
        made 17:74, `x` 10:15
      it can be "text"
        made 21:50, `x` 10:15

  13:34  the variable `never` has to be A
      it can be B
        made 17:74, `x` 10:15
      it can be "text"
        made 21:50, `x` 10:15

  22:40  the parameter `y` has to be A
      it can be B
        made 23:38

  25:27  the parameter `x` has to be A
      it can be B
        made 26:10, claimed by `new B() as any as A` 26:10
      it can be "text"
        made 26:42, claimed by `"text" as any as A` 26:42
*/
