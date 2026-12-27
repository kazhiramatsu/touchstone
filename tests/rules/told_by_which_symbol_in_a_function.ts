// open: 11:49
// As in told_by_which_symbol.ts, where what is asked about is the module's and a function asks.
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const told: any[] = [], b: any = new B(), yes = (): any => true;
const asked: any = new Proxy(function (): void { }, { get(t: any, k: any): any { if (typeof k === "symbol") told.push(k); return t[k]; } });
({}) instanceof asked;
class K { static x = 1; }
for (const k of told) Object.defineProperty(K, k, { value: yes });
function ask(): void { if (b instanceof K) used(b as any); }
ask();
