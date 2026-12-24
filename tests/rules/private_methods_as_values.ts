// open: 7:3, 12:7, 12:59, 12:88, 12:115, 13:46
// A private method that is read and not called where it is read. (Nobody else can name one, and the recorder did not either: what
// Node showed there was "something from outside", which the answer lacked.)
class A { a = 1; }
class B { b = 2; }
class Has {
  #give(x: any): any { return x; } static #fixed(x: any): any { return x; } get #made(): any { return (x: any): any => x; }
  read(): any { return this.#give; } made(): any { return this.#made; } static read(): any { return Has.#fixed; }
  inner(): any { return class { of(h: Has): any { return h.#give; } }; }
}
const h = new Has(), Inner = h.inner(), give = h.read(), inner = new Inner().of(h);
const b1: A = give(new B()), a1: A = Has.read()(new A()), b2: A = Has.read()(new B()), b3: A = h.made()(new B()), b4: A = inner(new B());
console.log(give === inner, a1 instanceof A, [b1, b2, b3, b4].every((x: any) => x instanceof B));
