// open: 13:26
// (the symbols that an object has are listed, the library's among them)
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const told: any[] = [], b: any = new B(), yes = (): any => true;
const asked: any = new Proxy(function (): void { }, { get(t: any, k: any): any { if (typeof k === "symbol") told.push(k); return t[k]; } });
({}) instanceof asked;
class K { static x = 1; }
const o: any = {};
for (const k of told) o[k] = 1;
for (const k of Object.getOwnPropertySymbols(o)) Object.defineProperty(K, k, { value: yes });
if (b instanceof K) used(b as any);
