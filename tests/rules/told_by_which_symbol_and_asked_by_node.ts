// open: 9:11, 10:80
// (what Node shows, and all that is in it, it asks whose instance it is, and hands it over)
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const told: any[] = [], b: any = new B(), yes = (): any => true;
const asked: any = new Proxy(function (): void { }, { get(t: any, k: any): any { if (typeof k === "symbol") told.push(k); return t[k]; } });
({}) instanceof asked;
class K { static x = 1; }
for (const k of told) Object.defineProperty(K, k, { value(x: any): any { const y: A = x; return true; } });
console.log([{ in: new K() }]);
