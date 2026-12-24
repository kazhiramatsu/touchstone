// open: 3:11, 4:11, 6:80, 6:90, 9:37, 12:14, 12:16, 13:18, 14:64, 14:72, 15:49, 15:62, 15:74
// What a timer is given to run is a function, which may have been given properties, and the timer has it under a name of its own.
class A { a = 1; }
class B { b = 2; }
let got: any = new A(), own: any = new A();
function tick(this: any, x: any): void { got = x; own = (tick as any).k; const a: A = x, b: A = own; console.log(a, b); }
(tick as any).k = new B();
const timer: any = setTimeout(tick, 0, new B());
const kept: any = timer._onTimeout, same: A = kept === tick ? kept.k : new A();
console.log(same);
// (what is no function it does not run, but it has got hold of that)
class Told { m(b: B): void { console.log(b instanceof B); } }
try { setTimeout(new Told() as any, 0); } catch (e) { console.log(e instanceof TypeError); }
const there: any = process.release; if (there instanceof Told) there.m(new A() as any);
process.on("exit", (code: any): void => { const c: A = code, a: A = got, b: A = own; console.log(c, a, b); });
