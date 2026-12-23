// open: 11:25
// (how to go through it)
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const told: any[] = [], b: any = new B();
const asked: any = new Proxy({}, { get(t: any, k: any): any { if (typeof k === "symbol") told.push(k); return t[k]; } });
try { for (const x of asked) { } } catch { }
const o: any = { };
for (const k of told) o[k] = function* (): any { yield b; };
for (const x of o) used(x);
