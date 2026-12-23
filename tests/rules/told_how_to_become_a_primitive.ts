// open: 11:80
// A proxy's trap is told the other symbols as well by which the library asks an object: what it becomes, how to go through it, what it is
// called, and whether `concat` spreads it.
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const told: any[] = [], b: any = new B();
const asked: any = new Proxy({}, { get(t: any, k: any): any { if (typeof k === "symbol") told.push(k); return t[k]; } });
`${asked}`;
const o: any = { };
for (const k of told) o[k] = (hint: any): any => { if (hint === "string") used(b); return "x"; };
`${o}`;
