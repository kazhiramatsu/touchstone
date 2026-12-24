// open: 10:10, 10:13, 15:9, 15:21, 15:47, 17:161
// What a class has beside what is asked of it: each line is one thing that the translation could say otherwise unseen.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(), o: any = { p: new A(), q: new A(), r: new A() }; let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : typeof x === "string" ? x : "."; };
// a class that stands in no function and no loop is one class: what is made by it is an instance of it
if (!(a instanceof A)) { const x: B = a; see(x); }
// `slice()` keeps each element at its index
{ const [x, y]: [A, B] = [a, b].slice() as any; see(x); see(y); }
// a setter is not what reading calls, where it stands alone, nor a getter what storing does
class K { set x(v: any) { o.p = b; void v; } get y(): any { o.r = b; return 1; } } void (new K() as any).x; try { (new K() as any).y = 1; } catch { } { const x: A = o.p, y: A = o.r; see(x); see(y); }
// `super` as a value by a written name, in a field that is static, and for what every object has
class P { static what: any = b; tag: any = 1; m(): any { return b; } get v(): any { return a; } toString(): any { return out ? b : "p"; } } class O extends P { other(): any { return 1; } } class Q extends O { static z: any = super.what; read(): any { const f: any = super["m"]; return [f.call === undefined, super["v"], super.toString()]; } toString(): string { return super.toString() + "q"; } }
{ const x: A = Q.z, y: A = new Q().read()[1], z: A = new Q().read()[2]; see(x); see(y); see(z); see(String(new Q())); } class N extends Map<string, A> { toString(): string { return super.toString() + "n"; } } see(String(new N()));
// the class above is asked for its name, which may be an object
class R { static name: any = { toString(): any { o.q = b; return "R"; } }; } class S extends R { static override name: any = "S"; } console.log("", S); { const x: A = o.q; see(x); }
// a member of a class is not what the type of the class itself says of the name
const V: { new (): any; x?: A } = class { get x(): any { return b; } get y() { return b; } }; void new V().x; void new V().y; const W: { new (): any; x?: A } = class { get x() { return b; } }; void new W().x;
console.log("", out);
// in part: 19:7, 19:133
