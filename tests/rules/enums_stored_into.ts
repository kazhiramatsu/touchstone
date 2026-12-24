// open: 8:87, 8:134, 9:78, 9:127, 10:44, 10:93, 10:141, 11:96, 11:143, 12:91, 12:139, 13:29, 13:29, 13:72, 13:120, 14:77, 14:125, 15:65, 15:105, 16:70, 16:122, 16:166
// Whoever has the object of an enum may store there: by another name, by a pattern, a loop, or as it is given away.
// Node's own translation does otherwise: it writes a member's value where the member is read.
class A { a = "a"; } class B { b = "b"; } class C { c = "c"; } class D { d = "d"; } class F { f = "f"; } class G { g = "g"; } class H { h = "h"; }
class I { i = "i"; } class J { j = "j"; } class L { l = "l"; } class M { m = "m"; }
let out = "";
const say = (v: unknown): void => { out += String(v) + " "; };
enum Named { x = 1, y } { const other: any = Named; other.x = new D(); const v: any = Named["x"]; if (typeof v === "object") { const x: A = v; say((x as any).d); } }
enum Pattern { x = 1, y } { [(Pattern as any).x] = [new F()]; const v: any = Pattern["x"]; if (typeof v === "object") { const x: A = v; say((x as any).f); } }
enum Itself { x = 1, y } { const it: any = Itself.valueOf(); it.x = new G(); const v: any = Itself["x"]; if (typeof v === "object") { const x: A = v; say((x as any).g); } }
enum Short { x = 1, y } { const { Short: it }: any = { Short }; it.x = new H(); const v: any = Short["x"]; if (typeof v === "object") { const x: A = v; say((x as any).h); } }
enum Looped { x = 1, y } { for ((Looped as any).x of [new I()]) say("in"); const v: any = Looped["x"]; if (typeof v === "object") { const x: A = v; say((x as any).i); } }
enum Direct { x = 1, y } { (Direct.x as any) = new J(); const v: any = Direct["x"]; if (typeof v === "object") { const x: A = v; say((x as any).j); } }
enum Numbered { x = 1, y } { (Numbered as any)[2] = new L(); const v: any = Numbered[2]; if (typeof v === "object") { const x: A = v; say((x as any).l); } }
enum Gone { x = 1, y } { delete (Gone as any).x; const v: any = Gone["x"]; if (v === undefined) { const x: A = new M() as any; say((x as any).m); } }
namespace S { export enum In { a = 1 } export const get = (): any => In.a; } (S as any).In.a = new A(); { const v: any = S.get(); if (typeof v === "object") { const x: B = v; say((x as any).a); } }
console.log(out);
