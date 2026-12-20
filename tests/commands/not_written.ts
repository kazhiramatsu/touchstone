// Where no test can be written for a cast: in what is stored to (by `^=` and by `++`), in a chain that goes on behind
// it, and where its classes cannot be named in one place. (One of each, and each has to say so.)
class A { a = 1; }
const o: any = { x: new A() };
(o.x as A) ^= 1;
++(o.x as A);
class Box { held: any; constructor(h: any) { this.held = h; } get<T>(): T { return this.held; } }
class D { d = 1; } const boxes: (Box | undefined)[] = [new Box(new A()), undefined, new Box(new D())];
for (const x of boxes) console.log(x?.get<A>().a);
const held: any[] = [];
function pick<T>(x: T, y: T): T { held.push(x, y, 5); return held[held.length - 1]; }
const b = (() => { class B { b = 1; } const padding = "a long enough body, longer than that of inA"; console.log(padding); return new B(); })();
function inA(): void { class C { c = 1; } const r = pick<C | typeof b>(new C(), b); console.log(r); }
inA();
