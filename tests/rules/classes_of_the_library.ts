// open: 10:3, 11:7, 11:18, 14:25, 14:37, 15:43, 17:90, 18:15, 18:34, 20:90, 20:108, 21:137, 21:195, 22:41, 22:47, 25:32, 25:99, 26:66, 27:71, 28:71, 137:5, 137:5, 141:5, 145:5, 149:5, 149:5
// Maps and sets are classes like any other: they can be extended, read from, asked about and named in another way.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B();
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
// the constructor gives its entries to the method that the instance has, and the fields are there after it
class Names extends Map<string, A> {
  last: A | undefined;
  set(k: string, v: A): this { see(v); this.last = v; return super_(this, k, v); }
  first(): A | undefined { for (const v of this.values()) return v; return undefined; }
}
function super_(m: any, _k: string, _v: A): any { return m; }
const n1 = new Names([["x", b]]); { const x: A | undefined = n1.last, y: A | undefined = n1.first(); see(x); see(y); }
class Kept extends Map<string, A> { constructor(from?: any) { super(from); this.set("own", a); } find(): A | undefined { return this.get("own"); } }
const k1 = new Kept(), k2 = new Kept([["x", b]]); { const ok: A | undefined = k1.find(), no: A | undefined = k2.get("x"); see(ok); see(no); }
for (const [, ok] of k1) { const x: A = ok; see(x); }
class Group extends Set<A> { }
const g1 = new Group([a]), g2 = new Group([b]); for (const ok of g1) see(ok); for (const no of g2) { const x: A = no; see(x); }
class Noted extends WeakSet<A> { add(v: A): this { see(v); return this; } } new Noted([a]).has(a); class Wrong extends WeakSet<A> { add(v: A): this { see(v); return this; } } new Wrong([b]).has(b);
class Keyed extends WeakMap<A, A> { set(k: A, v: A): this { see(k); see(v); return this; } } new Keyed([[a, b]]).get(a);
// which class a value is of
const some = (x: any, y: any, z: boolean): any => (z ? x : y), s1: any = some(new Map([["k", a]]), new Set([b]), true);
if (s1 instanceof Map) { const ok: A = s1.get("k"); see(ok); } else { for (const x of s1) { const no: A = x; see(no); } }
if (k1 instanceof Map) see(k1.get("own")); else see(k1); { const x: A = some(a, new Map(), true); if (!((x as any) instanceof Map)) { const ok: A = x; see(ok); } }
const M: any = Map, made: Map<string, A> = new M([["z", b]]); { const no: A | undefined = made.get("z"); see(no); }
const again: any = new (made.constructor as any)([["z", a]]); { const ok: A = again.get("z"); see(ok); }
// a method without its object does nothing, and one that is kept on another object finds nothing there
const loose: any = made.get; try { loose("z"); } catch { see(1); } try { ({ get: loose } as any).get("z"); } catch { see(1); }
// as texts they run nothing of the program's
see(String(made) + made); if ("get" in made && "size" in made && !("none" in made)) see(1);
console.log("", out, typeof made, typeof M, made.size + 1, M === Map);
