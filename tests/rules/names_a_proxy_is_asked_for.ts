// open: 4:11, 10:78, 12:64, 12:145, 14:104, 16:80
// A proxy hands over the name that it is asked for: `constructor` where the program writes `p.constructor`, though no text that the
// program makes spells that. `instanceof` and `new` ask for `prototype`.
class A { a = 1; }
class B { b = 2; }
class Of { of: any = new B(); }
class Hidden { h = 3; }
const of: any = new Of(), hidden: any = Hidden, seen: any[] = [];
const see = (x: any): void => { seen.push(typeof x === "function" ? x.name : typeof x); };
const p: any = new Proxy({ x: 1 } as any, { get(t: any, k: any): any { const v: B = of[k]; see(v); return t[k]; } });
see(p.x); see(p.constructor);
const c: any = new Proxy(A, { get(t: any, k: any): any { const v: B = typeof k === "string" ? hidden[k] : undefined; see(v); return t[k]; } }), made: A = new c(); see(made); see(new A() instanceof c);
// (what Node prints is asked whether it has a `constructor` of its own, and so is all that is above it)
console.log(Object.create(new Proxy({} as any, { getOwnPropertyDescriptor(_: any, k: any): any { const v: B = of[k]; see(v); return undefined; }, getPrototypeOf(): null { return null; } })));
// (a function that is not given to a proxy is called with no such name, whoever calls it)
queueMicrotask(() => { for (const k of ["of", "x"].map((x) => x + "")) { const v: B = of[k]; see(v); } console.log(seen.join(" ")); });
