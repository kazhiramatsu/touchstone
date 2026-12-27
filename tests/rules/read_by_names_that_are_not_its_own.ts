// open: 6:87, 7:171, 8:88, 9:100, 10:69, 10:117, 11:94, 12:75, 13:71, 14:77, 16:64, 17:83, 18:77, 19:98, 21:61, 23:67, 24:92, 26:92, 27:130, 29:46, 29:46, 29:69, 29:125, 29:139, 30:70, 30:106
// `o[k]` with a name that is not known to be one of its own there any more, or not to be one of a thing of the program's, may be anything that `o` finds.
class A { a = 1; }
class B { b = 1; }
const show = (x: unknown): void => { console.log(typeof x); };
{ let o: any = { toString: new A() }; for (const k of Object.keys(o)) { o = {}; const v: A = o[k]; show(v); } }
{ const later: (() => void)[] = []; for (const n of [1, 2]) { var w: any = n === 1 ? { toString: new A() } : {}; for (const k of Object.keys(w)) later.push(() => { const v: A = w[k]; show(v); }); } for (const f of later) f(); }
{ const o: any = { p: new A() }; for (let k of Object.keys(o)) { k = "toString"; const v: A = o[k]; show(v); } }
{ const o: any = { toString: 1 }, b: any = { p: new A() }; for (const k of Object.keys(o)) { const v: A = b[k]; show(v); } }
{ const o: any = { p: new A(), r: 0 }; o.f = (k: string) => { const v: A = o[k]; show(v); }; Object.keys(o).forEach(o.f); o.f("toString"); }
{ const o: any = { p: new A() }; for (const k of Object.keys(o).map((k) => `${k}x`)) { const v: A = o[k]; show(v); } }
{ const o: any = { p: new A() }; Object.keys(o).forEach((_, k) => { const v: A = o[k]; show(v); }); }
{ const o: any = { p: new A() }; Object.keys(o).reduce((k) => { const v: A = o[k]; show(v); return k; }, "toString"); }
{ const o: any = Object.create({ up: new B() }); for (const k in o) { const v: A = o[k]; show(v); } }
// other things have what the program did not put there
{ const o: any = "ab"; for (const k of Object.keys(o)) { const v: A = o[k]; show(v); } }
{ const o: any = [new A()]; for (const k of Object.keys(o)) { o.length = 0; const v: A = o[k]; show(v); } }
{ const o: any = new Uint8Array(1); for (const k of Object.keys(o)) { const v: A = o[k]; show(v); } }
{ const o: any = Object.assign(() => 1, { p: new B() }); for (const k of Object.keys(o)) { const v: A = o[k]; show(v); } }
class S { static s: any = new B(); }
{ const o: any = S; for (const k of Object.keys(o)) { const v: A = o[k]; show(v); } }
class D extends Map<any, any> { x: any = new B(); }
{ const o: any = new D(); for (const k of Object.keys(o)) { const v: A = o[k]; show(v); } }
{ const o: any = new Error("x"); o.more = new B(); for (const k of Object.keys(o)) { const v: A = o[k]; show(v); } }
// what has a setter alone gives nothing
{ const o: any = { p: new A(), set q(_: any) {} }; for (const k of Object.keys(o)) { const v: A = o[k]; show(v); } }
{ const o: any = { p: new A() }; Object.defineProperty(o, "q", { enumerable: true, set(_: any) {} }); for (const k in o) { const v: A = o[k]; show(v); } }
// who is told the list may put another name there
{ const o: any = { p: new A(), q: new A() }; Object.keys(o).filter((_, __, all) => { all[1] = "z"; return true; }).forEach((k) => { const v: A = o[k]; show(v); }); }
{ const o: any = { p: new A(), q: new A() }; Object.keys(o).forEach((k, _, all) => { all[1] = "z"; const v: A = o[k]; show(v); }); }
