// no rule: 7:1
// Whoever has the global object finds there what the program has put, by any name that he works out. Under one that the library has nothing is stored there.
class A { a = "a"; }
(globalThis as any).kept = new A();
const g: any = globalThis; g.f = function (this: any): any { return this; };
const h: any = g.f(); console.log(h["ke" + "pt"]);
globalThis.name = "x";
export { };
