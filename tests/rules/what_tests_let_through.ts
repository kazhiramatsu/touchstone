// open: 7:52, 7:51
// Tags, `in` and `instanceof`, each with the values that are easy to get wrong.
class P { id = 0; }
class A extends P { kind: string = "a"; a = "a"; }
class B extends P { kind: string = "b"; b = "b"; }
let out = "";
const see = (p: any): void => { out += p ? String((p as A).a)[0] : "0"; };
// tags: written another way, changed later, read through a name, of a literal
function byTag(p: any): void {
  if (p.kind === "a") see(p);
  if ("a" === p.kind) see(p);
  if (p["kind"] === "a") see(p);
  if ((p).kind === "a" || p.kind === "z") see(p);
  if (!(p.kind !== "a")) see(p);
  if (p?.kind === "a") see(p);
  const k = "a"; if (p.kind === k) see(p);
  switch (p.kind) { default: see(p); case "a": see(p); break; case "b": out += "b"; }
}
const changed: any = new B(); changed.kind = "a";
byTag(new A()); byTag(changed); byTag({ kind: "a" }); byTag(new B());
// NaN, 0 and -0, numbers and strings
class N extends P { t: any = NaN; n = "n"; } class Z extends P { t: any = -0; z = "z"; } class S extends P { t: any = "0"; s = "s"; } class U extends P { t: any; u = "u"; }
function nan(p: any): void { if (p.t === NaN) see(p); else out += "."; if (p.t === 0) see(p); if (p.t === "0") see(p); if (p.t === undefined) see(p); if (p.t === null) see(p); }
nan(new N()); nan(new Z()); nan(new S()); nan(new U());
// `in`, for fields, methods, what every object has, and a field that came later
class Late extends P { late?: number; constructor(set: boolean) { super(); if (set) (this as any).more = 1; } m(): void { } }
function has(p: any): void { if ("more" in p) see(p); if (!("more" in p)) see(p); if ("m" in p) see(p); if (!("m" in p)) see(p); if ("toString" in p) see(p); if (!("toString" in p)) see(p); if ("late" in p) see(p); }
has(new Late(true)); has(new Late(false)); has(new A()); has({ m: 1 }); has([]); has(see); has(Late);
// instanceof with classes as values
for (const C of [A, B, P] as any[]) for (const x of [new A(), new B(), {}, [], 1, "s", undefined, null, see, A] as any[]) if (x instanceof C) see(x); else out += typeof x === "object" && x ? "o" : "-";
console.log(out.length, out);
