// open: 4:11, 5:26, 7:7
// Even in strict mode, a Proxy with a no-op `set` trap ignores `p.expr = new A()`, so `p.expr` MUST stay open.
export {};
class A { readonly tag = "A"; }
const p: any = new Proxy({ expr: undefined as A | undefined }, { set() { return true; } });
p.expr = new A();
const x: A = p.expr;
console.log(x);
