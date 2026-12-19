// no rule: 5:15, 6:1, 8:14, 9:1, 9:28, 12:50
// With `Object`, `f.call` or a function that puts an accessor on an object a program can change what every object has.
const data = JSON.parse("{}");
const O = ({} as any).constructor;
const proto = O.getPrototypeOf(data);
O.defineProperty(proto, "kind", JSON.parse('{"value":"a"}'));
const look = data.__lookupGetter__, define = data.__defineGetter__;
const same = look.call(data, "__proto__").call(data);
define.call(same, "other", "a".toString.bind("a"));
class A { a = "a"; }
const F = (A as any).constructor;
console.log(({} as any).kind, ({} as any).other, F.call(null, "return 1")());
const G = (data as any)["constructor"];
console.log(typeof G);
