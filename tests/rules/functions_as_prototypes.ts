// open: 4:11, 5:1, 5:11, 10:9, 11:9, 14:9, 17:9, 18:151, 21:9, 22:9, 23:9, 29:9, 33:9, 34:30, 36:9, 38:9, 39:9
// A function and a class of the program's are what an object, an instance or a class's prototype inherits from, as any object is.
class A { a = 1; }
class B { b = 2; }
class C { c = 3; }
class D { d = 4; }
const plain: any = (): number => 1, other: any = function (): void { };
plain.kept = new A(); plain.wrong = new B();
const one: any = Object.setPrototypeOf({ }, plain);
{ const y: A = one.kept; console.log(y); }
{ const y: A = one.wrong; console.log(y); }
other.asks = function (this: any): any { return this.mine; };
const two: any = Object.setPrototypeOf({ mine: new B() }, other);
{ const y: A = two.asks(); console.log(y); }
const three: any = Object.setPrototypeOf(new C(), other);
try { three.apply(1); } catch { }
{ const y: A = three; console.log(y); }
class S { static stat: any = new A(); static bad: any = new C(); static get got(): any { return (this as any).own; } static set put(x: any) { { const y: A = x; console.log(y); } } }
class T extends S { }
const four: any = Object.setPrototypeOf({ own: new D() }, T);
{ const y: A = four.stat; console.log(y); }
{ const y: A = four.bad; console.log(y); }
{ const y: A = four.got; console.log(y); }
four.put = new B();
class U { m(): any { return new A(); } }
Object.setPrototypeOf(U.prototype, S);
const five: any = new U();
{ const y: A = five.m(); console.log(y); }
{ const y: A = five.bad; console.log(y); }
function Made(this: any): void { }
Made.prototype = plain;
const six: any = new (Made as any)();
{ const y: A = six.wrong; console.log(y); }
for (const k in one) { const y: A = one[k]; console.log(y); }
const seven: any = Object.setPrototypeOf({ }, function (first: number): void { void first; });
{ const y: A = seven.length; console.log(y); }
const eight: any = Object.setPrototypeOf({ }, async () => 1), nine: any = Object.setPrototypeOf({ }, function* () { });
{ const y: A = eight.name; console.log(y); }
{ const y: A = nine.name; console.log(y); }
