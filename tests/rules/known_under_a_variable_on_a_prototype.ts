// open: 4:1, 4:123, 5:1, 5:135, 7:29, 8:15, 9:1, 9:124, 10:1, 10:85
// What an object has from its prototype under the name that a variable says is another thing when something is stored there.
class P { }
function given(k: string): number { const o: any = new P(); if (o[k] !== 1) return 0; (P.prototype as any).a = "s"; const n: number = o[k]; return n; }
function under(k: string, j: string): number { const o: any = new P(); if (o[k] !== 1) return 0; (P.prototype as any)[j] = "s"; const n: number = o[k]; return n; }
// (and an accessor that stands there is one of the object below it, and of the prototype itself)
let turn = 0; class Turns { get a(): any { return turn++ % 2 ? "s" : 1; } }
class Takes { set a(_: any) { } }
function ofThePrototype(k: string): number { const o: any = Turns.prototype; if (typeof o[k] !== "number") return 0; const n: number = o[k]; return n; }
function taken(k: string): number { const o: any = Takes.prototype; o[k] = 1; const n: number = o[k]; return n; }
(P.prototype as any).a = 1; console.log(given("a")); (P.prototype as any).a = 1; console.log(under("a", "a"), ofThePrototype("a"), taken("a"));
export {};
