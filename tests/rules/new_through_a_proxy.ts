// open: 5:17, 5:43, 6:89
// first: 6:89
// `new` of a proxy without a trap for it runs the constructor of its target, and there `new.target` is the proxy.
class A { a = 1; }
class There { m(x: A): void { console.log(x.a); } }
class C { constructor() { const there: any = new.target; if (there !== C) new There().m(there); } }
const by: any = new Proxy(C, { });
new by();
