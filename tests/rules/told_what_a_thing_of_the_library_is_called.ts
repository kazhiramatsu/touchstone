// open: 10:33
// (the symbol that a trap was told names what the library has under it)
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const told: any[] = [], m: any = new Map();
const asked: any = new Proxy({}, { get(t: any, k: any): any { if (typeof k === "symbol") told.push(k); return undefined; } });
Object.prototype.toString.call(asked);
const t: any = m[told[0]];
if (typeof t === "string") used(t as any);
