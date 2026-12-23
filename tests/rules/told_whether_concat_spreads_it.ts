// open: 10:58
// (and whether `concat` spreads it: here an object counts what a proxy is asked for. Another one is one more element)
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const n: any = { length: 1, 0: new B() }, m: any = { length: 1, 0: new B() };
const asked: any = new Proxy({}, { get(t: any, k: any): any { n[k] = (n[k] ?? 0) + 1; return t[k]; } });
const none: any[] = [];
none.concat(asked);
for (const x of none.concat(n)) if (x instanceof B) used(x as any);
for (const x of none.concat(m)) if (x instanceof B) used(x as any);
