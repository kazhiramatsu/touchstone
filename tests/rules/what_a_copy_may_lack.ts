// open: 4:11, 8:58, 9:67, 10:70, 11:74, 12:52, 13:68, 14:68, 15:67, 16:22, 16:23, 16:72, 17:9, 17:63, 17:93, 18:65, 21:92
// A copy has what its source has itself: no methods and accessors of a class, nothing that is not counted, nothing that was taken away.
export {};
class C { a = 1; m(): void { } get g(): number { return 1; } static s(): void { } static t = 1; }
class E1 extends Error { code = 1; }
class E2 extends Error { constructor(public override message: string) { super(message); } }
const copy = (o: { message: string }): {} => ({ ...o });
{ const x: {} = { ...new C() }; if (!("m" in x)) { const n: string = x as any; } }
{ const x: {} = { ...(new C() as any) }; if (!("g" in x)) { const n: string = x as any; } }
{ const x: {} = Object.assign({}, new C()); if (!("m" in x)) { const n: string = x as any; } }
{ const { a, ...x } = new C(); const y: {} = x; if (!("m" in y)) { const n: string = y as any; } }
{ const x: {} = { ...C }; if (!("s" in x)) { const n: string = x as any; } }
{ const x: {} = { ...new E1("a") }; if (!("message" in x)) { const n: string = x as any; } }
{ const x: {} = { ...new E2("a") }; if (!("message" in x)) { const n: string = x as any; } }
{ const x: {} = copy(new E1("a")); if (!("message" in x)) { const n: string = x as any; } }
{ const x: {} = { ...({} as { a: number }) }; if (!("a" in x)) { const n: string = x as any; } }
{ const o = { a: 1 }; delete (o as any).a; const x: {} = { ...o }; if (!("a" in x)) { const n: string = x as any; } }
{ const x: {} = { ...{ ...new C() } }; if (!("m" in x)) { const n: string = x as any; } }
{ const x: {} = { ...new C() }; if (!("a" in x)) { const n: string = x as any; } }
{ const o = { a: 1, message: "b" }, x: { a: number; message: string } = { ...o }, y: {} = { ...x }; if (!("a" in y) || !("message" in y)) { const n: string = y as any; } }
{ const c = new C(); delete (c as any).a; const x: {} = { ...c }; if (!("a" in x)) { const n: string = x as any; } }
