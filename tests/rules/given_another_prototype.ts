// open: 11:62, 11:74, 12:73, 13:43, 14:45, 15:53, 16:56, 17:43, 18:84, 18:96, 19:62, 20:83, 21:88, 22:60, 24:64, 25:98, 26:95, 27:57, 28:44, 29:104, 30:121, 31:67, 33:70, 34:63, 34:73, 36:73, 37:92, 38:70, 38:82, 39:25, 39:51, 39:122, 39:134, 39:148, 39:197, 42:54, 42:79, 44:74, 44:129, 44:149, 45:127, 47:85
// What a program makes the prototype of an object, by whatever way, the object finds what it has not itself in: a field, a
// method and an accessor, which run with the object for `this`, and what is found from there in turn.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B();
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : typeof x === "object" ? "o" : "."; };

// by each of the ways
{ const o: any = Object.setPrototypeOf({ }, { k: b, l: a }), x: A = o.k, y: A = o.l; see(x); see(y); }
{ const o: any = { }; out += Reflect.setPrototypeOf(o, { k: b }); const x: A = o.k; see(x); }
{ const o: any = { __proto__: { k: b } }, x: A = o.k; see(x); }
{ const o: any = { "__proto__": { k: b } }, x: A = o.k; see(x); }
{ const o: any = { }; o.__proto__ = { k: b }; const x: A = o.k; see(x); }
{ const o: any = { }; o["__proto__"] = { k: b }; const x: A = o.k; see(x); }
{ const o: any = Object.create({ k: b }), x: A = o.k; see(x); }
{ const o: any = Object.create({ k: a }, { own: { value: b, enumerable: true } }), x: A = o.k, y: A = o.own; see(x); see(y); }
{ const o: any = Object.create(null, { own: { value: b } }), x: A = o.own; see(x); }
{ const give: any = Object.setPrototypeOf, o: any = { }; give(o, { k: b }); const x: A = o.k; see(x); }
{ const o: any = { }; Reflect.apply(Object.setPrototypeOf, null, [o, { k: b }]); const x: A = o.k; see(x); }
{ const [o]: any[] = [{ k: b }].map(Object.create as any), x: A = o.k; see(x); }
// what it finds there
{ const o: any = Object.create({ m(): any { return this; } }), x: A = o.m(); see(x); }
{ const o: any = Object.create({ get g(): any { return (this as any).own; } }); o.own = b; const x: A = o.g; see(x); }
{ const o: any = Object.create({ set s(v: any) { (this as any).kept = v; } }); o.s = b; const x: A = o.kept; see(x); }
{ const o: any = Object.create({ "0": b }), i: any = 0, x: A = o[i]; see(x); }
{ const o: any = Object.create({ x1: b }), x: A = o["x" + 1]; see(x); }
{ const o: any = Object.create({ *[Symbol.iterator](): any { yield b; } }); for (const v of o) { const x: A = v; see(x); } }
{ let put: any = a; const o: any = Object.create({ toString(): string { put = b; return "t"; } }); out += `${o}`; const x: A = put; see(x); }
{ const o: any = Object.create({ then(f: any): void { f(b); } }), x: A = await o; see(x); }
{ const o: any = Object.create({ toJSON(): any { return { toJSON: 1, j: "j" }; } }); out += JSON.stringify(o); }
{ const o: any = Object.create({ k: b }); for (const k in o) { const x: A = o[k]; see(x); } }
{ const o: any = Object.create({ k: b }), { k, ...rest } = o, x: A = k, y: A = rest.k; see(x); see(y); }
// from one to the next
{ const o: any = Object.create(Object.create(Object.create({ k: b }))), x: A = o.k; see(x); }
{ const p: any = { }, o: any = Object.create(p); Object.setPrototypeOf(p, { k: b }); const x: A = o.k; see(x); }
{ const p: any = { k: a }, o: any = Object.create(p); o.l = b; const x: A = p.l, y: A = o.k; see(x); see(y); }
{ class C { f: any = b; m(): any { return this; } get g(): any { return this; } } const o: any = Object.create(new C()), x: A = o.f, y: A = o.m(), z: A = o.g; (C.prototype as any).late = b; const w: A = o.late; see(x); see(y); see(z); see(w); }
// (`__proto__` is an accessor that all objects inherit from one: what does not inherit from that has nothing there. And a test of
//  it says nothing of what is there after it has got another)
{ const o: any = Object.create(Object.create(null)), x: A = o.__proto__ ?? b, y: A = o["__proto__"] ?? b; out += typeof o.__proto__; see(x); see(y); }
{ class Bare { } Object.setPrototypeOf(Bare.prototype, null); const o: any = new Bare(), x: any = o.__proto__, y: any = o["__proto__"]; out += typeof x + typeof y; }
{ const o: any = Object.create(a); if (o.__proto__ instanceof A) { const x: A = o.__proto__; Object.setPrototypeOf(o, b); const y: A = o.__proto__, z: A = o["__proto__"]; see(x); see(y); see(z); } }
{ const o: any = Object.create({ k: a }); if (o.k instanceof A) { const x: A = o.k; Object.setPrototypeOf(o, { k: b }); const y: A = o.k; see(x); see(y); } }
// (what is no object is the prototype of nothing, and gets none)
{ const o: any = { k: a }; o.__proto__ = 5; o.__proto__ = "text"; const x: A = o.k, y: A = o.length, z: A = Object.setPrototypeOf(a, A.prototype); see(x); see(y); see(z); out += Object.setPrototypeOf(5, { k: b } as any); }
console.log(out);
