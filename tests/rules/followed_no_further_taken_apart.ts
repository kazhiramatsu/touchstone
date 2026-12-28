// open: 4:7, 4:24
// What a proxy is said to have is copied out of it: its traps give the names and what stands under them.
const p: any = new Proxy({ a: 1 } as any, { get: () => "trap" }), o: any = { ...p }, { b, ...r } = p;
const n: number = o.a, m: number = r.a;
console.log(n, m, b);
