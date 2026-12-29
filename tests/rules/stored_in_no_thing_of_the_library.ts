// (who stores something in a thing of the program's makes no text of it, and a text runs nothing when it becomes one)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const env: any = process.env, mine: any = { n: 1 }, text: any = "z";
let does: () => void = () => { };
const o: any = { toString(): string { does(); return "x"; } };
Object.defineProperty(process.env, "TS_X", { value: o, writable: true, enumerable: true, configurable: true });
const h0 = new H(); does = (): void => { h0.p = new B(); }; if (h0.p === undefined) { mine.q = o; used(h0.p); } does = (): void => { };
const h1 = new H(); does = (): void => { h1.p = new B(); }; if (h1.p === undefined) { env["TS_H"] = text; used(h1.p); } does = (): void => { };
