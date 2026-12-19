// no rule: 5:3, 13:3
// The constructor is written once for every class that runs it; a class inside would be one class for all of them.
class A { a = "a"; }
class Body {
  constructor(x: unknown) {
    class Inner { y = x; }
    console.log(String((new Inner().y as A).a));
  }
}
class Sub extends Body { }
new Body(1); new Sub(new A());
class Parameter {
  constructor(x: unknown, f = (): unknown => { class Inner { y = x; } return new Inner().y; }) { console.log(String((f() as A).a)); }
}
class Other extends Parameter { }
new Parameter(1); new Other(new A());
