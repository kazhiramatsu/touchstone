// no rule: 6:1, 7:1, 8:1, 9:1, 10:1, 12:1
// What stands on a function of the library's nobody has written out: `apply` may stand there, or a setter that is told what comes.
class A { a = 1; }
const xs: any = [1];
Object.defineProperty(xs.push, "held", { set(v: any): void { const x: A = v; console.log(x.a); }, configurable: true });
(Array.prototype.push as any).held = new A();
(Map.prototype.get as any).held = new A();
(parseInt as any).held = new A();
Object.assign(Math.max, { held: new A() });
Object.defineProperty(Math.min, "held", { value: new A() });
delete (Array.prototype.push as any).held;
Object.setPrototypeOf(Math.max, new A());
