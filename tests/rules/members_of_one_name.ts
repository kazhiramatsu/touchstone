// open: 9:61, 9:62, 10:7, 11:20, 11:21, 12:20, 12:21, 13:20, 13:21, 13:21
// Of two members of one name in an object literal the later is there, and a field hides its class's method. The rules
// keep both, which says more than is so: the casts below are right.
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
const first = { make(): P { return new A(); }, ["make"](): P { return new B(); } } as unknown as { make(): P };
const second = { make(): P { return new A(); }, ["make"]: (): P => new B() } as unknown as { make(): P };
class Hides { make(): P { return new A(); } constructor() { (this as { make: () => P }).make = () => new B(); } }
const third: { make(): P } = new Hides();
console.log(String((first.make() as B).b));
console.log(String((second.make() as B).b));
console.log(String((third.make() as B).b));
