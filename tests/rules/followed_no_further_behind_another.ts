// open: 4:7
// A proxy of a proxy asks the inner one.
const inner: any = new Proxy({ a: 1 } as any, { get: () => "trap" }), p: any = new Proxy(inner, {});
const n: number = p.a;
console.log(n);
