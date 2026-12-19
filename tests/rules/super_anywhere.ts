// open: 6:14, 10:3
// `super(...)` runs the constructor above on the object that is being made: also from an arrow function, also behind a class
// inside of the constructor that has one of its own, and passed on by a class that writes none.
class A { a: string = "a"; }
class B { b: string = "b"; }
class Base { kept: A; constructor(x: any) { this.kept = x; } }      // wrong, for the last two
class Late extends Base { constructor(x: any) { const up = (y: any): void => { super(y); }; up(x); void this.kept.a; } }      // right: none of the last two
class Passes extends Late { }
class Around extends Base {
  own: A;                                                           // wrong
  constructor(x: any) {
    class Inner extends Other { constructor() { super(new A()); } }
    const inner: any = new Inner();
    super(x);
    this.own = x; void (inner.other as A);                          // right
  }
}
class Other { other: A; constructor(x: any) { this.other = x; } }   // right: it is never given anything else
class Below extends Other { constructor() { super(new A()); } }
new Late(new A()); new Passes(new A()); new Below();
const around: any = new Around(new B()), base: any = new Base(new B());
console.log(around.kept.b, around.own.b, base.kept.b);
