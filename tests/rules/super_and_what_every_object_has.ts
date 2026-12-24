// open: 9:24, 12:14, 13:14, 28:65, 28:82, 29:15, 30:6, 31:23, 32:6
// What every object has from the library, asked for through `super`: a program can put another on a prototype above, and
// `super.toString()` finds that. Where nobody has, `super.valueOf()` is `this`. And what a getter up there gives is called
// with the receiver for `this`.
class B { b = 1; }
class Top { top = 1; }
class A extends Top { a = 1; }
class D extends A {
  text(): any { return super.toString(); }
  value(): any { return super.valueOf(); }
}
function use(x: Top): void { console.log(x instanceof Top, x); }
function too(x: Top): void { console.log(x instanceof Top, x); }
const d = new D();
console.log(d.text());
use(d.value());
(A.prototype as any).toString = function (): any { return new B(); };
(Top.prototype as any).valueOf = function (this: any): any { return this instanceof D ? new B() : this; };
use(d.value());
too(d.text());

class P { p = 1; }
class Q extends P { self(): P { return super.valueOf() as P; } }
function see(x: P): void { console.log(x instanceof P, x); }
see(new Q().self());

class G { g = 1; get fn(): () => G { return () => this; } }
class H extends G { get fn(): () => G { return () => new G(); } up(): G { return super.fn(); } }
function look(x: G): void { console.log(x instanceof G, x); }
look(new H().up());
Object.defineProperty(G.prototype, "fn", { get(this: G): unknown { return function (this: unknown): unknown { return this instanceof H ? new B() : this; }; }, configurable: true });
look(new H().up());
