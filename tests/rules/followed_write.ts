// open: 15:7, 17:25, 17:42, 39:7, 42:66
// What is stored in a proxy that nobody else gets hold of its trap is told, with the target, the name and the proxy. Without a trap the target gets
// it: a setter of the target's runs for the proxy, and else the proxy is told what it has under the name and is asked to define that.
class A { a = 1; }
class B { b = "b"; }
const used = (...xs: any[]): number => xs.length;
const target: any = { x: new A() };
const told: any = new Proxy(target, { set(t: any, k: any, v: any, r: any): boolean { used(t === target, k, v, r === told); t[k] = v instanceof A ? v : new A(); return true; } });
told.x = new B(); told["y" + ""] = new A(); told[Symbol.iterator] = 1; told.z = 2;
const a: A | undefined = told.x, b: A | undefined = target.y, c: A | undefined = target.z;
used(a, b, c);

const kept: any = { y: 1, set own(v: any) { this.is = v; used(this === plain); } }, plain: any = new Proxy(kept, {});
plain.x = new A(); plain["w" + ""] = new B(); plain.own = new B(); plain["ow" + "n"] = new B();
const d: A | undefined = kept.x, e: B | undefined = kept.is;
used(d, e, plain.x, kept.w, plain.is);
class Up { is: any = 0; set me(v: any) { this.is = v; } }
class Below extends Up { }
const below: any = new Proxy(new Below(), {});
below.me = new A(); below.is2 = new B();
used(below.is, below.is2);

// `defineProperty` and `getOwnPropertyDescriptor` hear of a plain store
const defined: any = new Proxy({ } as any, {
  getOwnPropertyDescriptor(t: any, k: any): any { used(t, k); return Reflect.getOwnPropertyDescriptor(t, k); },
  defineProperty(t: any, k: any, how: any): boolean { used(k, how, how.value, how.writable); t[k] = new A(); return true; },
});
defined.x = new B();
const f: A | undefined = defined.x;
used(f);

// a store with a receiver: who gets it is not whose setter it is
const first: any = {}, second: any = {};
const through: any = new Proxy(first, { set(t: any, k: any, v: any, r: any): boolean { return Reflect.set(t, k, v, k === "to" ? second : r); } });
through.x = new A(); through.to = new B();
const g: A | undefined = first.x, h: B | undefined = second.to;
used(g, h, first.to);
const read: any = new Proxy({ get me(): any { return this; }, x: new B() } as any, { get(t: any, k: any, r: any): any { return Reflect.get(t, k, k === "me" ? second : r); } });
const i: B | undefined = read.x;
used(read.me === second, i);
used(Reflect.get(read, "me", first), Reflect.get(plain, "x", first), Reflect.set(plain, "own", new A(), second), Reflect.set(plain, "v", new A(), second), second.is, second.v);
used(Reflect.set({}, "k", new B(), plain), kept.k, Reflect.get({ get me(): any { return this; } }, "me", plain) === plain);
const both: any = { get me(): any { return [this]; }, set me(v: any) { used(v, this); } }, third: any = {}, traps: any = new Proxy({} as any, { set(_t: any, _k: any, v: any, r: any): boolean { used(v, r); return true; } });
used(Reflect.get(new Proxy(both, {}), "me", third), Reflect.set(both, "me", new B(), plain), Reflect.set(traps, "x", new B(), third));

// a list behind one gets what is stored as a list does
const list: any[] = [new A()], over: any = new Proxy(list, {});
over[1] = new A(); over[0] = new B();
over.note = new A(); over.length = 2;
used(list[1], list[0], over.length, over[0], over.note);
// and what is deleted is gone
const less: any = new Proxy({ x: 1, y: 2 } as any, { deleteProperty(t: any, k: any): boolean { used(k); delete t[k]; return true; } });
delete less.x; delete less["y" + ""];
const gone: any = new Proxy({ x: 1 } as any, {});
delete gone.x;
used(less.x, less.y, gone.x);
