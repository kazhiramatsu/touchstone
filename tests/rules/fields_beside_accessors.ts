// open: 12:7, 12:34, 12:61, 12:82, 12:100, 12:130, 15:88, 16:13
// A field is made whatever accessor has its name, in its class or above, and nothing is stored through that: with a name
// that is worked out as well, be it known, any text, a number or a symbol.
class A { a: string = "a"; }
class B { b: string = "b"; }
const held: any = new A(), calls: string[] = [], x: any = "x", some: any = ["x", "y"][0], s: any = Symbol("s");
class P { get x(): any { calls.push("get"); return held; } set x(_: any) { calls.push("set"); } get 1(): any { return held; } }
class C extends P { [x]: any = new B(); }
class D extends P { [some]: any = new B(); [s]: any = new B(); }
class E { static get x(): any { return held; } }
class F extends E { static [x]: any = new B(); static [some + "z"]: any = new B(); }
const c: A = (new C() as any).x, d: A = (new D() as any).x, e: A = (F as any).x, p: A = new P().x, one: A = (new D() as any)[1], t: A = (new D() as any)[s];
for (const v of [c, d, e, p, one, t] as any[]) console.log(v.a, v instanceof B);
// (a literal's property is made as well, and what has the name before it is gone)
const l: any = { get x(): any { calls.push("literal"); return held; }, [x]: new B() }, y: A = l.x;
console.log(y.a, (y as any) instanceof B, calls.join(), Object.keys(new D()).length);
