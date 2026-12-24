// open: 11:77
// Code from outside that has been handed nothing of the program's but plain values, and its own things, calls nothing of the
// program's when it runs: what a test has said still holds.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A): void } = (v: any): void => { };
const x: any = new Function("return { get now() { return 1; }, keep(v) { this.v = v; } };")();
x.keep(1); x.keep(x);
const h = new H();
if (h.p === undefined) { x.now; `${x}`; console.log(1); console.log(); used(h.p); }
h.p = new B();
