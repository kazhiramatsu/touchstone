// Node shows of a proxy what it stands for, and asks its handler for nothing.
const used = (...xs: any[]): number => xs.length;
let told: any = 0;
const p: any = new Proxy({ a: { b: 1 }, get c(): any { told = "a getter"; return 1; } } as any, { get(): any { told = "a trap"; return 1; }, ownKeys(): any { told = "names"; return []; } });
console.log(p, [p], { q: p }, told); console.dir(p); console.error("%d", 1);
used(told);
const deep: any = new Proxy(new Map([["k", { deep: p }]]) as any, {});
console.log(deep);
class A { a = 1; }
const sure: any = new Proxy({ v: new A() } as any, {}), v: A = sure.v;
used(v);
// (it reads one thing of that, to see whether the proxy has been revoked)
const first: any = new Proxy({ get 0(): any { told = this; return 1; } } as any, {});
console.log("%s", 1, [first]);
used(told);
