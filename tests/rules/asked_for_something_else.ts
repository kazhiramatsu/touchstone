// open: 9:22, 14:102, 15:105, 16:126, 17:118, 18:99, 19:100, 20:98, 21:101
// One of the library's things may ask itself for something else than it is asked for: `flags` of a pattern asks for `global` and seven
// more, and the program may have given it a prototype with an accessor of that name.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
let does: () => void = () => { };
const re: any = /a/, k: string = ["now", "flags"][Number(1)]!;
Object.setPrototypeOf(re, { __proto__: /b/, get global(): boolean { does(); return true; } });
const asks = (): any => re.flags;
class K { get g(): any { return re.flags; } }
const it = new K();
const h0 = new H(); does = (): void => { h0.p = new B(); }; if (h0.p === undefined) { re.flags; used(h0.p); } does = (): void => { };
const h1 = new H(); does = (): void => { h1.p = new B(); }; if (h1.p === undefined) { re["flags"]; used(h1.p); } does = (): void => { };
const h2 = new H(); does = (): void => { h2.p = new B(); }; if (h2.p === undefined) { const { flags } = re; void flags; used(h2.p); } does = (): void => { };
const h3 = new H(); does = (): void => { h3.p = new B(); }; if (h3.p === undefined) { Reflect.get(re, "flags"); used(h3.p); } does = (): void => { };
const h4 = new H(); does = (): void => { h4.p = new B(); }; if (h4.p === undefined) { re[k]; used(h4.p); } does = (): void => { };
const h5 = new H(); does = (): void => { h5.p = new B(); }; if (h5.p === undefined) { asks(); used(h5.p); } does = (): void => { };
const h6 = new H(); does = (): void => { h6.p = new B(); }; if (h6.p === undefined) { it.g; used(h6.p); } does = (): void => { };
const h7 = new H(); does = (): void => { h7.p = new B(); }; if (h7.p === undefined) { `${re}`; used(h7.p); } does = (): void => { };
