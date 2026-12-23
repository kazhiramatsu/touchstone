// open: 10:71
// (what an object is called)
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const told: any[] = [], b: any = new B();
const asked: any = new Proxy({}, { get(t: any, k: any): any { if (typeof k === "symbol") told.push(k); return t[k]; } });
Object.prototype.toString.call(asked);
const o: any = { };
for (const k of told) Object.defineProperty(o, k, { get(): any { used(b); return "x"; } });
Object.prototype.toString.call(o);
