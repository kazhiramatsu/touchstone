// open: 9:11, 11:26, 12:26
// (and here the name says itself which primitive it becomes)
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const told: any[] = [], b: any = new B(), yes = (): any => true;
const asked: any = new Proxy(function (): void { }, { get(t: any, k: any): any { if (typeof k === "symbol") told.push(k); return t[k]; } });
({}) instanceof asked;
class K { static x = 1; }
const name: any = { [Symbol.toPrimitive](): any { return told[0]; } };
Object.defineProperty(K, name, { value: yes });
if (b instanceof K) used(b as any);
