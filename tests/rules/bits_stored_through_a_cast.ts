// open: 6:2
// What is read under the name is an A, and what is stored there a number, for which the cast is asked too.
class A { a = 1; }
class Changing { get n(): any { return new A(); } set n(v: any) { console.log(v); } }
const changing = new Changing();
(changing.n as A | undefined as any) |= 2;
