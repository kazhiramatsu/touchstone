// no rule: 7:1
// What the library makes of a text may be the same.
class A { a = 1; }
class B { b = 1; }
const any = (v: any): any => v, k: any = "__proto__", there: any = { b: new B() }, o: any = {};
const it: any = Object(k);
o[it] = there;
if (o.b !== undefined) { const x: A = any(new B()); console.log(x instanceof A); }
export { };
