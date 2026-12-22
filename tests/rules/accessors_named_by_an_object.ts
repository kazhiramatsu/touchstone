// open: 8:7, 8:21
// Where a literal or a class has an accessor under a name that an object spells, that is asked for its text.
class A { a = 1; }
class B { b = 2; }
let asked: any = new A(), too: any = new A();
const o: any = { get [{ toString: () => { asked = new B(); return "k"; } } as any]() { return 1; } };
class D { get [{ toString: () => { too = new B(); return "k"; } } as any]() { return 1; } }
const u: A = asked, v: A = too;
console.log(u, v, o.k, (new D() as any).k);
