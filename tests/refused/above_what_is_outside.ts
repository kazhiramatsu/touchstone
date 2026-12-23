// no rule: 9:1
// What the program puts above something from outside whoever has that gets hold of. From then on what comes from outside may be
// that too, or may lead to a class or a function, and none of these can be given it for a prototype.
class A { a = 1; }
class B { b = 2; }
class Told { m(x: A): void { console.log(x); } }
const there: any = process.release;
console.log(typeof there.m);
Object.setPrototypeOf(there, new Told());
if (there instanceof Told) there.m(new B() as any);
