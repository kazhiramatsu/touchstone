// open: 7:15, 7:21, 7:27, 9:23, 9:41, 9:50, 9:63, 9:68, 9:83, 10:109, 11:29, 13:15, 14:40, 14:84, 14:95, 15:7, 15:51, 15:74, 15:101, 15:124, 15:130, 15:153, 15:158, 15:158, 15:167, 15:176, 15:176, 15:190, 16:7, 16:70, 17:36, 17:46, 18:13, 18:13, 18:14, 18:47, 18:48
// What is stored by an accessor is asked for what the type there says, whoever has the accessor: a class below or above, an
// object literal, whose accessors are asked as its methods are, or a class itself, where the type names more than it has.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(); let out = "";
interface P { x: A; y: A; "z": A } class P { }
class D extends P { kept: any; get x(): any { return this.kept; } set x(v: any) { this.kept = v; } set ["y"](v: any) { this.kept = v; } set "z"(v: any) { this.kept = v; } }
const p: P = new D(); p.x = b; p.x = a; p.y = b; p["z"] = b; [p.x, p.y] = [b, a]; p.x ??= b;
class Up { kept: any; get x(): any { return this.kept; } set x(v: any) { this.kept = v; } } interface Low { x: A } class Low extends Up { }
const low: Low = new Low(); low.x = b; low.x = a;
// a field that no accessor has the name of asks itself
interface Q { w: A } class Q { } const q: Q = new Q(); q.w = b;
const m: { x(): A; y(v: A): void } = { x() { return b; }, y(v: any) { void v; } }; m.x(); m.y(b);
const o: { readonly x: A; set y(v: A); z: A } = { get x() { return b; }, set y(v: any) { void v; }, get z() { return b; }, set z(v) { void v; } }; void o.x; o.y = b; o.y = a; o.z = b; void o.z;
const said: { readonly x: A } = { get x(): any { return b; } }; void said.x;
class C { static [k: string]: A; } C.x = b; [C.y] = [b]; C["z"] = a;
class E { } (E as typeof E & { z: A }).z = b; (E as typeof E & { z: A }).z = a;
console.log("", out, Object.keys(C).length);
