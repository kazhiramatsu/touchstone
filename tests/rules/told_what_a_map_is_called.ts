// open: 6:142
// (what a `Map` is called)
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const b: any = new B(), asked: any = new Proxy(new Map(), { get(t: any, k: any): any { if (typeof k === "symbol" && t[k] !== undefined) used(b); return t[k]; } });
Object.prototype.toString.call(asked);
