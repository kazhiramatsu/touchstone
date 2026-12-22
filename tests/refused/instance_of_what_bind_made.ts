// no rule: 9:13
// Whether something is an instance of a function that `bind` has made that function asks the one that it was made of.
class A { a = 1; }
class B { b = 2; }
let got: any = new A();
function F(this: any): void { }
Object.defineProperty(F, Symbol.hasInstance, { value: (v: any) => { got = v; return true; } });
const bound: any = F.bind(null), b: any = new B();
console.log(b instanceof bound);
const x: A = got;
console.log(x);
