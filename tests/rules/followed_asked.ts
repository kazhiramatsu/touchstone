// open: 15:30, 48:180
// What else a proxy is asked for that nobody else gets hold of: whether it has something, what it inherits from, whether it is an array.
class A { a = 1; }
class B { b = "b"; }
const used = (...xs: any[]): number => xs.length;
const target: any = { x: 1 };
const has: any = new Proxy(target, { has(t: any, k: any): any { used(t === target, k); return new B(); } });
used("x" in has, "none" in has, ("n" + "o") in has, Reflect.has(has, "refl"), Symbol.iterator in has);
if ("none" in has) used(has);
used(Reflect.has(new Proxy({} as any, { has(_t: any, k: any): any { return used(k); } }), "refl"));
const up: any = new Proxy(new A(), { getPrototypeOf(t: any): any { used(t); return B.prototype; } });
used(up instanceof B, up instanceof A, Object.getPrototypeOf(up) === B.prototype, Reflect.getPrototypeOf(up));
const plain: any = new Proxy(new A(), {});
used(plain instanceof A, plain instanceof B, Object.getPrototypeOf(plain) === A.prototype, "a" in plain);
if (plain instanceof A) used(plain.a); else used("never");
used(new Proxy({} as any, { getPrototypeOf(t: any): any { used(t); return null; } }) instanceof A);
const lists: any = new Proxy([1, 2] as any, {});
used(Array.isArray(lists), Array.isArray(plain), lists.length, lists[0], typeof lists);
if (Array.isArray(lists)) used([lists]);
const does: any = new Proxy(function (): void { } as any, {});
if (typeof does === "function") used([does]);
const own: any = new Proxy({ x: 1 } as any, {
  getOwnPropertyDescriptor(t: any, k: any): any { used(t, k); return undefined; },
  isExtensible(t: any): boolean { used(t); return true; },
  preventExtensions(t: any): boolean { used(t); Object.preventExtensions(t); return true; },
});
used(Object.hasOwn(own, "y"), Object.isExtensible(own), Reflect.isExtensible(own));
Reflect.preventExtensions(own);
const other: any = new Proxy({} as any, { preventExtensions(t: any): boolean { used(t); Object.preventExtensions(t); return true; } });
Object.preventExtensions(other);
const less: any = new Proxy({ x: new A() } as any, { deleteProperty(t: any, k: any): boolean { used(t, k); return true; } });
used(Reflect.deleteProperty(less, "y"), Object.is(less, less), Object.is(less, own));
switch (less) { case own: used("no"); break; case less: used("yes"); }

// kept, handed on, given back and thrown it is what it was
const o: any = { p: plain, q: [plain] }, { p, q: [q] } = o, back = (x: any): any => x;
used(p === plain, q === plain, back(plain) === plain, [...o.q][0] === plain, { ...o }.p === plain, o.q.map(back)[0] === plain, o.q.includes(plain), o.q.indexOf(plain));
o.q.push(has); o.q.unshift(has); o.q.forEach((x: any) => used(x));
used(o.q.filter((x: any) => x === has).length, o.q.find((x: any) => x === plain), o.q.some((x: any) => x === plain));
const m = new Map<any, any>(), s = new Set<any>(), w = new WeakMap<any, any>(), ws = new WeakSet<any>();
m.set("k", plain); m.set(plain, new B()); s.add(plain); w.set(plain, plain); ws.add(plain);
used(m.get("k") === plain, m.get(plain), m.has(plain), s.has(plain), w.get(plain) === plain, w.has(has), ws.has(plain), m.delete(plain), w.delete(plain));
class Keeps { v: any; constructor(v: any) { this.v = v; } get(): any { return this.v; } }
used(new Keeps(plain).get() === plain);
const gen = function* (): any { yield plain; return plain; };
for (const x of gen()) used(x === plain);
const go = async (): Promise<void> => {
  const r: any = await plain, then: any = new Proxy({} as any, { get(_t: any, k: any): any { used(k); return k === "then" ? (ok: any): void => { ok(new A()); } : undefined; } }), x: A = await then;
  const held: Promise<any> = Promise.resolve(plain);
  used(held);
  used(r === plain, x, (await Promise.resolve(plain)) === plain, await new Promise((ok) => { ok(then); }));
};
void go();
