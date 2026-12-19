// open: 7:52, 7:51
// The value of each kind of expression, of a call however it ends, of a parameter, of a property however it is named.
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
let out = "";
const see = (p: any): void => { out += p ? String((p as A).a)[0] : "0"; };
// throwing and catching
function f(): void { throw new B(); }
try { f(); } catch (e) { see(e); }
try { try { f(); } finally { out += "f"; } } catch (e) { see(e); }
try { (undefined as any).x; } catch (e) { see(e); }
// returns from everywhere
function g(x: number): any { if (x === 0) return new A(); if (x === 1) { return new B(); } switch (x) { case 2: return new B(); default: } try { return new B(); } finally { out += "r"; } }
for (let i = 0; i < 4; i++) see(g(i));
// an expression's value
let v: any; see(v = new B()); see((1, new B())); see(v ?? new A()); see(null ?? new B()); see(false || new B()); see(true && new B()); see(out ? new B() : new A());
see((v &&= new B())); see(((v as any) ??= new A())); see((() => new B())()); see(new (class_())());
function class_(): any { return B; }
// recursion, and a function's own name
const fact = function self(n: number, p: any): any { return n === 0 ? p : self(n - 1, p); }; see(fact(3, new B()));
// missing and extra arguments
const two = (x?: any, y: any = new B()): void => { see(y); if (x) see(x); }; two(); two(new B()); two(new A(), new B()); (two as any)(new A(), new A(), new B());
// a constructor's parameter, a default one, and `this` leaking
const seen: any[] = []; class L { l = new B(); constructor(p: any = new B()) { seen.push(this, p); } } new L(); new L(new A()); see(seen[0]); see(seen[1]); see(seen[0].l);
// a property by every way of naming it
const o: any = { x: new B(), ["y"]: new B(), 1: new B(), "two words": new B() }; see(o.x); see(o["y"]); see(o[1]); see(o["1"]); see(o["two words"]); const one = 1; see(o[one]);
const none: any = undefined; see(none?.x); see(none?.x.y); see(none?.()); see(none?.[0]); see(none?.x()); see(o?.x); see(o?.["y"]); see(o.none?.z);
o.z = new B(); o["w"] = new B(); o[2] = new B(); see(o.z); see(o.w); see(o["2"]);
console.log(out.length, out);
