// open: 10:20, 10:21, 11:20, 11:21, 12:20, 12:21, 13:20, 13:21, 14:20, 14:21
// `o["m"]()` and `o[k]()` hand o over as `this`, as `o.m()` does.
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; me(): P { return this; } }
const b = new B();
const k = "me";
const own = { b: "o", me(): unknown { return this; } };
const list = [function (this: unknown) { return this; }];
console.log(String((b["me"]() as A).a));
console.log(String((b[k]() as A).a));
console.log(String(((b["me"])() as A).a));
console.log(String((own["me"]() as A).a));
console.log(String((list[0]!() as A).a));
