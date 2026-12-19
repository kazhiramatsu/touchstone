// open: 7:24, 7:25, 13:117, 13:118
// Every run of a constructor evaluates the class inside it anew, and what the class's functions use is that run's.
class A { a = "a"; }
class Body {
  constructor(x: unknown) {
    class Inner { y = x; }
    console.log(String((new Inner().y as A).a));      // wrong, for a Body
  }
}
class Sub extends Body { }
new Body(1); new Sub(new A());
class Parameter {
  constructor(x: unknown, f = (): unknown => { class Inner { y = x; } return new Inner().y; }) { console.log(String((f() as A).a)); }      // wrong
}
class Other extends Parameter { }
new Parameter(1); new Other(new A());
