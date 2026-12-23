// no rule: 5:52, 5:100, 6:19, 7:1, 8:1, 9:1, 10:1, 11:1
// A function of the library's for which the program has to be looked through before anything of it is followed is not taken by another
// name, nor is one of which nobody knows which it is.
class A { a = "a"; } const o: any = {}, name: any = ["assign", "defineProperty"][o.n ? 0 : 1];
const { defineProperty, setPrototypeOf } = Object; defineProperty(o, "x", { get: () => new A() }); setPrototypeOf(o, A.prototype);
const O = Object; O.getOwnPropertySymbols(o);
(Object as any)[name](o);
(globalThis as any).Math = o;
globalThis.Object = o;
(process as any).noDeprecation = o; (process as any).noDeprecation = true;
({ constructor: { keys: (x: any) => o } }).constructor.keys(o);
export { };
