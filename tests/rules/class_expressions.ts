// open: 9:30, 9:119, 11:9, 11:27, 11:45, 11:57, 12:52, 12:87, 13:101, 13:135, 13:163, 14:5, 14:75, 14:82
// A class that is an expression is one like any other: in a variable, returned, handed on, with a name of its own inside.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B();
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : typeof x === "string" ? x : "."; };
const One = class { f: A = a; m(): any { return this.f; } }, Two = class Inner extends One { static own(): any { return Inner; } self(): any { return new Inner(); } };
{ const ok: A = new One().f, no: A = new (class { f: any = b; })().f, t: InstanceType<typeof Two> = new Two().self(), o: InstanceType<typeof Two> = new One() as any; see(ok); see(no); see(t.m()); see(Two.own() === Two); void o; }
const make = (f: any): any => class { f: any = f; static s: any = f; is(o: any): boolean { return o instanceof (this.constructor as any); } }, X = make(a), Y = make(b);
{ const x: A = new X().f, y: A = new Y().f, s: A = X.s, t: A = Y.s; see(x); see(y); see(s); see(t); see(new X().is(new Y())); }
class Late { static of: any = class extends Late { g: A = b; }; g: any = a; } { const no: A = new Late.of().g, ok: A = new Late().g; see(no); see(ok); }
{ const list: any[] = [class { v: any = a; }, class { v: any = b; }]; for (const C of list) { const v: A = new C().v; see(v); } const named: A = One.name as any, same: A = Two.name as any; see(named); see(same); }
let Again = class { v: any = a; }; Again = class { v: any = b; }; { const v: A = new Again().v; see(v); } if (a instanceof One) see(1);
(class { static { see("block"); } }); void class { [Symbol.iterator](): any { return [b].values(); } };
console.log("", out, One.name, Two.name, new One().constructor.name, class { }.name, (class Named { }).name);
