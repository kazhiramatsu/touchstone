// open: 2:7, 3:7, 4:7, 4:19, 5:11, 5:44, 6:7
const o: { a: number } = { a: 1 };
const p = new Proxy(o, {}); delete (p as any).a;
const x: number = o.a; console.log(typeof x);
class C { v = 1 } const c = new C(); const q = new Proxy(c, {}); Object.defineProperty(q, "v", { get: undefined });
const y: number = c.v; console.log(typeof y);
// tested: ; open: 2:7, 3:7, 4:7, 4:19, 5:11, 5:44, 5:66, 6:7
