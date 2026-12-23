// no rule: 4:1, 5:28, 6:16, 7:1
// Whoever has the global object finds there what the program has put, by any name that he works out: nothing is stored there then.
class A { a = "a"; }
(globalThis as any).kept = new A();
const g: any = globalThis; g.f = function (this: any): any { return this; };
const h: any = g.f(); console.log(h["ke" + "pt"]);
globalThis.name = "x";
export { };
