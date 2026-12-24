// open: 11:9, 11:27, 11:49, 12:9, 13:9, 14:9, 22:9, 22:30, 23:9, 25:27, 26:9, 27:9, 28:9, 32:1, 32:1, 33:9, 34:9, 35:1, 42:9, 43:9, 46:9
// What `new` makes of a function is an object that finds what stands on the function's `prototype`, and is given to it as `this`.
// Who calls the function without `new` gets what it returns.
class A { a = 1; }
class B { b = 2; }
function Point(this: any, x: A) { this.x = x; }
Point.prototype.get = function (this: any): any { return this.x; };
Point.prototype.both = function (this: any): any { return [this.get(), this.shared]; };
Point.prototype.shared = new B();
const p: any = new (Point as any)(new A());
{ const x: A = p.x; const y: A = p.get(); const z: B = p.shared; console.log(x, y, z); }
{ const x: B = p.x; console.log(x); }
{ const x: A = p.both()[1]; console.log(x); }
{ const x: B = p.constructor; console.log(x === Point as any, p instanceof Point, Object.keys(p)); }
// a prototype of its own, with a method above it
function Base(this: any) { this.base = new A(); }
Base.prototype.up = function (this: any): any { return this.base; };
function Derived(this: any) { (Base as any).call(this); this.own = new B(); }
Derived.prototype = Object.create(Base.prototype);
Derived.prototype.constructor = Derived;
const d: any = new (Derived as any)();
{ const x: A = d.up(); const y: B = d.own; console.log(x, y, d instanceof Base, d instanceof Derived, p instanceof Base); }
{ const x: B = d.up(); console.log(x); }
// what it returns, if that is an object
function Other(this: any, how: number) { this.k = new A(); if (how === 0) return new B(); if (how === 1) return 5; }
{ const x: B = new (Other as any)(0); console.log(x); }
{ const x: B = new (Other as any)(1).k; console.log(x); }
{ const x: B = Reflect.construct(Other, [2]).k; console.log(x); }
// the prototype that it had when it was called, or one that is no object
function Late(this: any) { }
const early: any = new (Late as any)();
Late.prototype = { k: new A() };
{ const x: B = early.k ?? new B(); console.log(x); }
{ const x: B = new (Late as any)().k; console.log(x); }
Late.prototype = null;
{ const x: string = new (Late as any)().toString(); console.log(x); }
// what every object has may stand on the prototype
function Has(this: any) { }
Has.prototype.hasOwnProperty = (): any => new A();
Has.prototype.toString = (): any => { seen = new A(); return "has"; };
let seen: any = new B();
{ const x: B = new (Has as any)().hasOwnProperty("k"); console.log(x, `${new (Has as any)()}`); }
{ const x: B = seen; console.log(x); }
// called without `new`
function made(this: any): any { return this === undefined ? new A() : undefined; }
{ const x: B = made.call(undefined); console.log(x); }
