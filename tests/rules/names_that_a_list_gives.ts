// open: 7:43, 8:33, 8:43, 10:44, 12:40, 13:51, 14:51, 17:13
// No program makes the text `constructor`: that is taken for granted. But who lists all that a class's prototype has is given it,
// stores under it, and hands it to a proxy.
class A { a = 1; }
class B { b = 2; }
class Of { of: any = new B(); }
const of: any = new Of(), copy: any = {}, seen: string[] = [];
const see = (x: any): void => { seen.push(typeof x === "function" ? x.name : typeof x); };
for (const k of Object.getOwnPropertyNames(A.prototype)) copy[k] = 1;
for (const k of Object.keys(copy)) { const v: B = of[k]; see(v); }
const p: any = new Proxy({} as any, {
  set(_: any, k: any): boolean { const v: B = of[k]; see(v); return true; },
  deleteProperty(_: any, k: any): boolean { const v: B = of[k]; see(v); return true; },
  defineProperty(_: any, k: any): boolean { const v: B = of[k]; see(v); return true; },
});
for (const k of Object.getOwnPropertyNames(A.prototype)) { p[k] = 1; delete p[k]; Reflect.defineProperty(p, k, { value: 1, configurable: true }); }
console.log(seen.join(" "));
