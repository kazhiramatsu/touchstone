// open: 6:7, 6:69, 6:81, 7:7, 7:66, 7:90, 8:7, 8:41, 8:53, 10:69, 10:97, 10:121, 11:7, 11:82, 11:94, 12:18, 12:39, 13:7, 13:53, 14:7, 15:5, 15:29, 15:41
// A proxy keeps to a type where its getters give what that says, read as whoever has the type may read them.
interface T { a: number; b?: string }
const kept: T = new Proxy({ a: 1 }, { get(t: any, k: any, r: any): any { return Reflect.get(t, k, r); } }), k: number = kept.a;
const plain: T = new Proxy({ a: 1, b: "s" }, {}), b: string | undefined = plain.b;
const wrong: T = new Proxy<any>({ a: 1 }, { get: (): any => "s" }), w: number = wrong.a;
const more: T = new Proxy<any>({ a: 1 }, { get: (): any => 1 }), m: string | undefined = more.b;
const none: T = new Proxy<any>({}, {}), n: number = none.a;
// (the names that a type tells of elsewhere are asked for too)
const any: any = new Proxy({ x: 1 } as any, { get: (): any => 5 }), sees: { a?: string } = any, s: string | undefined = sees.a;
const named: Record<string, string> = new Proxy<any>({}, { get: (): any => 5 }), r: string = named["q"]!;
class A { a = 1; f(): number { return this.a; } }
const inst: A = new Proxy(new A(), {}), f: number = inst.f();
const u: { kind: "x"; v: number } | { kind: "y"; v: string } = new Proxy<any>({ kind: "x", v: 1 }, { get: (_t: any, k: any): any => (k === "kind" ? "x" : "str") });
if (u.kind === "x") { const v: number = u.v; console.log(v); }
console.log(k, b, w, m, n, s, r, f, s === undefined);
