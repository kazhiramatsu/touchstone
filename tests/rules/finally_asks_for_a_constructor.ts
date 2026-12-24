// open: 6:19, 8:9
// `finally` asks whatever it is called for for its `constructor` first, even where there is no `then` to call.
class A { a = 1; }
class B { b = 2; }
let got: any = new A();
const last: any = Promise.prototype.finally;
try { last.call({ get constructor(): any { got = new B(); return undefined; } }, () => 2); } catch { }
{ const x: A = got; console.log(x); }
// in part: 6:19
