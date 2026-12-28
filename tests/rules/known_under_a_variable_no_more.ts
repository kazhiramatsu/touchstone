// open: 3:76, 4:1, 4:119, 5:1, 5:152, 6:1, 6:113, 7:1, 7:113, 8:1, 8:129, 10:1, 10:134, 12:1, 12:143, 14:1, 14:157, 15:1, 15:125, 16:161, 17:1, 17:112, 18:1, 18:83, 19:1, 19:154, 20:1, 20:128, 23:1, 23:111, 24:1, 24:90, 26:1, 26:76, 27:1, 27:89
// What `x[k]` was is not what it is: something else has been stored under a name that k may say, or k says another one each time.
let turn = 0; const other = (a: any, b: any): any => (turn++ % 2 ? b : a), key = { toString: (): string => other("a", "b") };
function named(k: string): number { const o: any = { a: 1 }; if (typeof o[k] !== "number") return 0; o.a = "s"; const n: number = o[k]; return n; }
function symbols(k: symbol): number { const o: any = { [Symbol.iterator]: 1 }; if (typeof o[k] !== "number") return 0; o[Symbol.iterator] = "s"; const n: number = o[k]; return n; }
function shorter(k: number): number { const o: any = [1]; if (o[k] === undefined) return 0; o.length = 0; const n: number = o[k]; return n; }
function gone(k: string): number { const o: any = { a: 1 }; if (o[k] === undefined) return 0; delete o.a; const n: number = o[k]; return n; }
function under(k: number, j: number): number { const xs: any = [1]; if (typeof xs[k] !== "number") return 0; xs[j] = "s"; const n: number = xs[k]; return n; }
function put(o: any, j: number | string): void { o[j] = "s"; }
function elsewhere(k: string, j: string): number { const o: any = { a: 1 }; if (typeof o[k] !== "number") return 0; put(o, j); const n: number = o[k]; return n; }
class Not { does(o: any, j: number): void { void [o, j]; } } class Putting extends Not { override does(o: any, j: number): void { o[j] = "s"; } }
function perhaps(k: number, j: number, by: Not): number { const xs: any = [1]; if (typeof xs[k] !== "number") return 0; by.does(xs, j); const n: number = xs[k]; return n; }
// (another object, or another name)
function another(k: string): number { const o: any = { a: 1 }, p: any = { a: "s", o }; let q: any = o; if (typeof q[k] !== "number") return 0; q = p; const n: number = q[k]; return n; }
function moved(k: string): number { const o: any = { a: 1, b: "s" }; if (typeof o[k] !== "number") return 0; k = "b"; const n: number = o[k]; return n; }
function again(): void { const o: any = { a: 1, b: "s" }; for (let i = 0; i < 2; i++) { if (typeof o[k] === "string") return; var k: any = i ? "b" : "a"; const n: number | undefined = o[k]; console.log(n); } }
function says(k: any): number { const o: any = { a: 1, b: "s" }; if (typeof o[k] !== "number") return 0; const n: number = o[k]; return n; }
function gives(k: any): number { const o: any = { a: 1, b: "s" }; o[k] = 1; const n: number = o[k]; return n; }
function either(k: any, by: boolean): number { const o: any = { a: 1, b: "s" }; if (by) { if (typeof o[k] !== "number") return 0; } else o[k] = 1; const n: number = o[k]; return n; }
function deep(k: any): number { const o: any = { a: { c: 1 }, b: { c: "s" } }; if (typeof o[k].c !== "number") return 0; const n: number = o[k].c; return n; }
// (accessors)
class Turns { get a(): any { return other(1, "s"); } set a(_: any) { } }
function asked(k: string): number { const o: any = new Turns(); if (typeof o[k] !== "number") return 0; const n: number = o[k]; return n; }
function told(k: string): number { const o: any = new Turns(); turn = 1; o[k] = 1; const n: number = o[k]; return n; }
// (what stores another thing)
function length(k: string): string { const o: any = [1]; o[k] = "2"; const s: string = o[k]; return s; }
function bytes(k: number): string { const o: any = new Uint8Array(1); o[k] = "2"; const s: string = o[k]; return s; }
console.log(named("a"), symbols(Symbol.iterator), shorter(0), gone("a"), under(0, 0), elsewhere("a", "a"), perhaps(0, 0, new Not()), perhaps(0, 0, new Putting()), another("a"), moved("a")); again();
console.log((turn = 0, says(key)), (turn = 0, gives(key)), (turn = 0, either(key, true)), (turn = 0, either(key, false)), (turn = 0, deep(key)), (turn = 0, asked("a")), told("a"), length("length"), bytes(0));
export {};
