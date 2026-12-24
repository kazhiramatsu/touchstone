// open: 6:11, 14:26
// A proxy's trap is told by which symbol the library asks. The program may put something under it that says of anything that it is an
// instance: it need not be one after `instanceof` then (here a proxy lists the symbol as
// one of its names).
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const told: any[] = [], b: any = new B(), yes = (): any => true;
const asked: any = new Proxy(function (): void { }, { get(t: any, k: any): any { if (typeof k === "symbol") told.push(k); return t[k]; } });
({}) instanceof asked;
class K { static x = 1; }
const lists: any = new Proxy({}, { ownKeys() { return told; }, getOwnPropertyDescriptor() { return { value: yes, enumerable: true, configurable: true }; }, get() { return yes; } });
const o: any = Object.assign({}, lists);
if (b instanceof o) used(b);
// in part: 12:36, 12:64
