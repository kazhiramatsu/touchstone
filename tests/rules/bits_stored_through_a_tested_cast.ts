// open: 6:2
// A cast that is a test lets through what passes it, and what is stored through it is asked before that.
class A { a = 1; }
class Changing { get n(): any { return new A(); } set n(v: any) { console.log(v); } }
const changing = new Changing();
(changing.n as A | undefined as any) |= 2;
// tested: 6:2; without: 6:2
