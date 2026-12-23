// no rule: 7:1
// And so may be what a method makes of it.
class A { a = 1; }
class B { b = 1; }
const any = (v: any): any => v, k: any = "__proto__", there: any = { b: new B() }, o: any = {};
const same: any = k.trim();
o[same] = there;
if (o.b !== undefined) { const x: A = any(new B()); console.log(x instanceof A); }
export { };
