// no rule: 7:9, 14:5, 20:9, 26:9
// `var e` under `catch (e)` declares a variable of the function, and assigns the one of the clause.
class A { a = "a"; }
class B { b = "b"; }
function f(): string {
  try { throw new A(); } catch (e) {
    var e: any = new B();
    return String((e as A).a);
  }
}
function g(): string {
  let out = "";
  try { throw new A(); } catch (e) {
    for (var e of [new B()] as any[]) out += String((e as A).a);
  }
  return out;
}
function h(): string {
  try { throw new A(); } catch (\u0065) {
    var e: any = new B();
    return String((e as A).a);
  }
}
function i(): string {
  try { throw new A(); } catch (e) {
    var [e] = [new B()] as any[];
    return String((e as A).a);
  }
}
console.log(f(), g(), h(), i());
