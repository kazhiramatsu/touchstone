// open: 8:14, 8:29, 12:19, 18:19, 22:19, 28:19, 33:19, 38:19, 43:9, 45:72, 45:98, 47:9, 48:73, 48:100, 54:9, 55:7, 55:51, 55:92, 55:99, 55:118, 62:45, 62:71, 69:19, 78:19, 86:19, 91:19, 97:19, 98:19, 98:19, 98:19, 104:19, 107:19, 111:19, 113:19, 115:19, 120:40, 121:52, 122:19, 134:72
// What `Object.defineProperty` and its kin give an object, and what a read finds there: a value of its own on an object, an
// instance, a class and an array's element; an accessor of a function of the program's on an object, an instance and a
// class; what a descriptor runs as it is read; what changes a property that was tested before it is read again; what
// `Reflect` reads, stores and deletes.
class A { a = 1; }
class B { b = 2; }
function use(x: A) { return x.a; }
{
  const o: any = {};
  Object.defineProperty(o, "k", { value: new B(), enumerable: true });
  console.log(use(o.k as A));
}
{
  class C { c = 3; }
  const c = new C();
  Object.defineProperty(c, "g", { get() { return new B(); } });
  console.log(use((c as any).g as A));
  let seen: unknown;
  Object.defineProperty(c, "s", { set(v: unknown) { seen = v; } });
  (c as any).s = new B();
  console.log(use(seen as A));
}
{
  // (a number spells the name of an accessor too)
  const n: any = {};
  Object.defineProperty(n, 1, { get() { return new B(); } });
  console.log(use(n[1] as A));
}
{
  class S { static t = 1; }
  Object.defineProperty(S, "u", { get() { return new B(); } });
  console.log(use((S as any).u as A));
}
{
  const xs: unknown[] = [new A()];
  Object.defineProperty(xs, 0, { value: new B() });
  console.log(use(xs[0] as A));
}
{
  // (the descriptor's own getters run as the library reads it, those of what it says of the property too)
  const box: { v: A | B } = { v: new A() };
  const desc = { get value() { box.v = new B(); return 1; } };
  const o: any = {};
  if (box.v instanceof A) { Object.defineProperty(o, "k", desc); const t: A = box.v; console.log(t.a); }
  const told: { v: A | B } = { v: new A() };
  const what = { value: 1, get enumerable() { told.v = new B(); return true; } };
  if (told.v instanceof A) { Object.defineProperty(o, "j", what); const t: A = told.v; console.log(t.a); }
  // (what is no object gets nothing: the call throws)
  try { Object.defineProperty(undefined as any, "k", { value: 1 }); } catch (e) { console.log(e instanceof TypeError); }
}
{
  // (an accessor that an object is given between a test of its property and a read of it)
  const box: { v: A | B } = { v: new A() };
  if (box.v instanceof A) { Object.defineProperty(box, "v", { get: () => new B() }); const t: A = box.v; console.log(t.a); }
}
{
  // (reading the name of such an accessor runs it, wherever that is)
  const box: { v: A | B } = { v: new A() };
  const p: any = {};
  Object.defineProperty(p, "h", { get() { box.v = new B(); return 1; } });
  if (box.v instanceof A) { void p.h; const t: A = box.v; console.log(t.a); }
}
{
  // (a function given as the value of an instance's own property is called in the place of the class's method)
  class M { m(): unknown { return new A(); } }
  const i = new M();
  Object.defineProperty(i, "m", { value: () => new B() });
  console.log(use(i.m() as A));
}
{
  // (what was read of an instance before it was given an accessor is read through it afterwards)
  class W { w = 1; }
  const reader = (x: W): unknown => (x as any).late;
  const wi = new W(), later = (): void => { Object.defineProperty(wi, "late", { get() { return new B(); } }); };
  console.log(reader(wi));
  later();
  console.log(use(reader(wi) as A));
}
{
  // (a spread of an instance calls what it has been given as an accessor of its own)
  class G { g = 1; }
  const i = new G();
  Object.defineProperty(i, "h", { get() { return new B(); }, enumerable: true });
  const copy: any = { ...i };
  console.log(use(copy.h as A));
}
{
  const all: any = {};
  Object.defineProperties(all, { a: { value: new B() }, b: { value: 1, writable: false } });
  console.log(use(all.a as A));
  try { all.b = 2; } catch (e) { console.log(e instanceof TypeError); }
}
{
  const o = { k: new B() as unknown };
  const d = Object.getOwnPropertyDescriptor(o, "k")!;
  console.log(use(d.value as A), typeof d.get, d.writable);
  console.log(use(Object.getOwnPropertyDescriptors(o).k!.value as A));
}
{
  // (a descriptor has the accessor itself, which can be called, and given to another object)
  const o = { get g() { return new B() as unknown; } };
  const d = Object.getOwnPropertyDescriptor(o, "g")!;
  console.log(use(d.get!() as A));
  const other: any = {};
  Object.defineProperty(other, "g", d);
  console.log(use(other.g as A));
}
{
  const o: Record<string, unknown> = { k: new B() };
  console.log(use(Reflect.get(o, "k") as A), Reflect.has(o, "k"), Reflect.ownKeys(o).length, Object.getOwnPropertyNames(o).length);
  Reflect.set(o, "j", new B());
  console.log(use(o.j as A));
  Reflect.defineProperty(o, "i", { value: new B() });
  console.log(use(o.i as A));
}
{
  // (the descriptors of every name have what a read under any name gives, an array's length too, and its accessors)
  const ds: any = Object.getOwnPropertyDescriptors([new B()]);
  console.log(ds.length.value + 1, use(ds[0].value as A));
  const gs: any = Object.getOwnPropertyDescriptors({ get a() { return new B(); } });
  console.log(use(gs.a.get() as A));
}
{
  // (and between a test of a property and a read of it, under a name that no accessor has anywhere)
  const shelf: { item: A | undefined } = { item: new A() };
  if (shelf.item instanceof A) { Reflect.deleteProperty(shelf, "item"); const w: A | undefined = shelf.item; console.log(w === undefined); }
}
{
  // (what Reflect deletes is undefined afterwards: a field that every instance has from its beginning too)
  class P { p: A | undefined = new A(); }
  const q = new P();
  Reflect.deleteProperty(q, "p");
  if (q.p === undefined) { const z: unknown = new B(); console.log(use(z as A)); }
}
// in part: 96:9, 97:19, 97:41, 97:48, 103:9, 104:19
