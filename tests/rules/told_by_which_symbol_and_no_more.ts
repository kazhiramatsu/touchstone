// open: 
// (where nothing is put there that can be called, `instanceof` says what it always does)
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const told: any[] = [], b: any = new B(), yes = (): any => true;
const asked: any = new Proxy(function (): void { }, { get(t: any, k: any): any { if (typeof k === "symbol") told.push(k); return t[k]; } });
({}) instanceof asked;
class K { static x = 1; }
const o: any = {}, some: any[] = [new A(), new B()];
for (const k of told) o[k] = 1;
for (const x of some) if (x instanceof A) used(x);
