// open: 13:106, 14:108, 15:114, 16:108, 17:96, 17:107, 18:111, 19:98, 19:109, 20:107, 21:109
// Whoever uses a pattern calls the `exec` that it has, asks for its `lastIndex` and makes texts of what it is given: any of that may be the program's.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
let does: () => void = () => { };
class R { exec(s: string): null { does(); return null; } get global(): boolean { does(); return true; } }
const re: any = /a/, twin: any = /b/;
re.exec = (s: string): null => { does(); return null; };
twin.lastIndex = { valueOf(): number { does(); return 0; } };
const say = { toString(): string { does(); return "a"; } } as any;
const h1 = new H(); does = (): void => { h1.p = new B(); }; if (h1.p === undefined) { re.test("a"); used(h1.p); } does = (): void => { };
const h2 = new H(); does = (): void => { h2.p = new B(); }; if (h2.p === undefined) { twin.exec("a"); used(h2.p); } does = (): void => { };
const h3 = new H(); does = (): void => { h3.p = new B(); }; if (h3.p === undefined) { "a".replace(re, "b"); used(h3.p); } does = (): void => { };
const h4 = new H(); does = (): void => { h4.p = new B(); }; if (h4.p === undefined) { "a".search(re); used(h4.p); } does = (): void => { };
const h5 = new H(); does = (): void => { h5.p = new B(); }; if (h5.p === undefined) { /c/.test(say); used(h5.p); } does = (): void => { };
const h6 = new H(); does = (): void => { h6.p = new B(); }; if (h6.p === undefined) { twin.compile(say); used(h6.p); } does = (): void => { };
const h7 = new H(); does = (): void => { h7.p = new B(); }; if (h7.p === undefined) { new RegExp(say); used(h7.p); } does = (): void => { };
const h8 = new H(); does = (): void => { h8.p = new B(); }; if (h8.p === undefined) { "a".match(re); used(h8.p); } does = (): void => { };
const h9 = new H(); does = (): void => { h9.p = new B(); }; if (h9.p === undefined) { "a".match(twin); used(h9.p); } does = (): void => { };
console.log([h1, h2, h3, h4, h5, h6, h7, h8, h9].map((h) => typeof h.p).join());
