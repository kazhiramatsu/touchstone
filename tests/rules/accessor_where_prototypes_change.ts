// open: 4:1, 7:9, 12:40
// Where the program gives something another prototype, an accessor is still one of its own things': the library's have a mark.
class A { a = 1; } class B { b = 2; } class C { c = 3; } class D { d = 4; } class E { e = 5; } class F { f = 6; }
class Bare { } const plain: any = new Bare(); console.log(new Map([[1, new E()]]).size);
Object.setPrototypeOf(plain, F.prototype);
Object.defineProperty(plain, "one", { get: () => new B() });
{ const x: A = plain.one; console.log(x); }
class Above { m(): any { return 1; } } class Below extends Above { }
Object.defineProperty(Below.prototype as any, "m", { get: () => () => new D(), configurable: true });
{ const it: Above = new Below(); show(it); }
// (what is said of it finds the accessor as before)
function show(it: Above): void { const x: C = it.m(); console.log(x); }
