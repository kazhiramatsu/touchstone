// open: 7:6, 7:30, 8:6, 8:30, 8:58, 8:83, 9:66, 9:97
// Texts with half a character in them, which Lean's strings cannot hold: two of them must not become one.
class A { a: string = "a"; }
class B { b: string = "b"; }
const o: any = {}, show = (x: any): void => { console.log(typeof x); };
o["\ud800"] = new A(); o["\ud801"] = new B(); o["\ue000"] = new A(); o["\ue000d800"] = new B(); o["\udc00a"] = new B(); o["\ufffd"] = new B();
show(o["\ud800"] as A); show(o["\ue000"] as A);
show(o["\ud801"] as A); show(o["\ue000d800"] as A); show(o["\udc00a"] as A); show(o["\ufffd"] as A);
o["\ud800 \ud801"] = new A(); o["\ud800 \ud802"] = new B(); show(o["\ud800 \ud801"] as A); show(o["\ud800 \ud802"] as A);
const tag = (x: any): void => { if (x.k === "\ud800") show(x.v as A); };
tag({ k: "\ud800", v: new A() }); tag({ k: "\ud801", v: new B() });
