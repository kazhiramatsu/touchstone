// open: 4:11
// A handler is told of a property by a text or a symbol, whatever else has gone out.
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const p: any = new Proxy({ b: new B() }, {
  get(t: any, k: any): any { if (typeof k === "object") used(k); return t[k]; }, has(t: any, k: any): any { if (typeof k === "object") used(k); return k in t; }, getOwnPropertyDescriptor(t: any, k: any): any { if (typeof k === "object") used(k); return undefined; },
  set(t: any, k: any): any { if (typeof k === "object") used(k); return true; }, defineProperty(t: any, k: any): any { if (typeof k === "object") used(k); return true; }, deleteProperty(t: any, k: any): any { if (typeof k === "object") used(k); return true; },
});
p.c = new B(); "c" in p; delete p.c; Object.defineProperty(p, "c", { value: 1 }); Object.getOwnPropertyDescriptor(p, "c"); p.b;
