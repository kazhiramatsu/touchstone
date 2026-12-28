// open: 4:64, 5:67, 6:41, 6:77, 7:84, 8:82, 9:90, 10:62
// The name of an error stands on a prototype, and so does the message of one that is given none: what the program puts on the prototype
// of a class of its own its instances have, and Node asks it for a text where it shows them.
class C extends Error { } (C.prototype as any).name = 5; const a: string = new C().name; void a;
class D extends Error { } (D.prototype as any).message = 5; const b: string = new D().message; void b;
class G extends Error { } Object.assign(G.prototype, { message: 5 }); const e: string = new G().message; void e;
class H extends Error { } const p: any = H.prototype; p["mess" + "age"] = 5; const f: string = new H().message; void f;
class I extends Error { } Object.setPrototypeOf(I.prototype, { name: 5 }); const g: string = new I().name; void g;
class J extends TypeError { } class K extends J { } (J.prototype as any).name = 5; const h: string = new K("m").name; void h;
class M { [Symbol.toPrimitive] = (hint: any): any => { const s: "never" = hint; void s; return "t"; }; }
class L extends Error { } const v = new L(); Object.defineProperty(L.prototype as any, "message", { value: new M() }); console.error("%O", { in: v });
// what the library has there is a text
class N extends Error { } (N.prototype as any).other = 5; const i: string = new N().name + new N().message, j: string = new Error().message; void i; void j;
