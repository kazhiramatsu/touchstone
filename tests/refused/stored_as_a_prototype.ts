// no rule: 8:39, 9:66, 10:81, 11:71, 12:104, 13:39, 14:29, 15:28
// `o.__proto__ = v` gives an object another prototype by a setter that all objects inherit. What inherits nothing has none, and
// gets a property of its own by the name, of which nobody keeps account: an object that is made without a prototype or left with
// none, and what has one of those above it. (Undefined and null are one value here: what may be undefined may be null.)
class A { a: string = "a"; }
class B { b: string = "b"; }
const b: any = new B();
{ const o: any = Object.create(null); o.__proto__ = b; for (const v of Object.values(o)) { const x: A = v as any; console.log(x.a); } }
{ const p: any = Object.create(null), o: any = Object.create(p); o.__proto__ = b; for (const v of Object.values(o)) { const x: A = v as any; console.log(x.a); } }
{ class C { } const o: any = new C(); Object.setPrototypeOf(C.prototype, null); o.__proto__ = b; for (const v of Object.values(o)) { const x: A = v as any; console.log(x.a); } }
{ class C { } const o: any = new C(); Object.setPrototypeOf(o, null); o["__proto__"] = b; for (const v of Object.values(o)) { const x: A = v as any; console.log(x.a); } }
{ class C { } class D extends C { } const o: any = new D(); Reflect.setPrototypeOf(C.prototype, null); o.__proto__ = b; for (const v of Object.values(o)) { const x: A = v as any; console.log(x.a); } }
{ const o: any = { __proto__: null }; o.__proto__ = b; const x: A = { ...o }.__proto__ as any, y: A = o.__proto__; console.log(x.a, y.a); }
{ const o: any = { }; ({ p: o.__proto__ } = { p: Math.random() < 0 ? null : { k: b } } as any); console.log(o.k.b); }
{ const o: any = { }; for (o.__proto__ of [null, { k: b }]) console.log(o.k.b); }
