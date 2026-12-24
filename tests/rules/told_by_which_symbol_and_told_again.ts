// open: 6:11, 11:11, 14:26
// A proxy's trap is told by which symbol the library asks. The program may put something under it that says of anything that it is an
// instance: it need not be one after `instanceof` then (here another proxy's trap
// puts it there, which was told by the program).
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const told: any[] = [], b: any = new B(), yes = (): any => true;
const asked: any = new Proxy(function (): void { }, { get(t: any, k: any): any { if (typeof k === "symbol") told.push(k); return t[k]; } });
({}) instanceof asked;
class K { static x = 1; }
const through: any = new Proxy(K, { defineProperty(t, k, d) { return Reflect.defineProperty(t, k, d); } });
for (const k of told) Object.defineProperty(through, k, { value: yes });
if (b instanceof K) used(b as any);
// in part: 12:58
