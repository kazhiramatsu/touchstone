// open: 13:56
// (what the accessor gives need not be a function: the accessor itself is called, for the class)
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const told: any[] = [], b: any = new B(), yes = (): any => true;
const asked: any = new Proxy(function (): void { }, { get(t: any, k: any): any { if (typeof k === "symbol") told.push(k); return t[k]; } });
({}) instanceof asked;
class K { static x = 1; }
const who: any[] = [];
for (const k of told) Object.defineProperty(K, k, { get(): any { who.push(this); return undefined; } });
if (b instanceof K) { }
for (const w of who) if (typeof w === "function") used(w as any);
