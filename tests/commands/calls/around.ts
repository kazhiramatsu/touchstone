// What an expression does beside its own call: a trap of a proxy, and a getter that every object has.
export {};
const m = (n: number): number => n + 1, get = (t: any, k: PropertyKey): any => (k === "m" ? m : t[k]);
const p: any = new Proxy({}, { get });
console.log(p.m(1));
Object.defineProperty(Object.prototype, "late", { get() { return m; }, configurable: true });
console.log(({} as any).late(3));
delete (Object.prototype as any).late;
