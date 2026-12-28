// open: 5:1, 5:107, 6:1, 6:144, 7:1, 7:165
// Where more than the instances of classes may have an accessor, what `x[k]` gives is asked anew each time.
let turn = 0; const other = (a: any, b: any): any => (turn++ % 2 ? b : a);
class Shared { static get a(): any { return other(1, "s"); } }
function shared(k: string): number { const o: any = Shared; if (typeof o[k] !== "number") return 0; const n: number = o[k]; return n; }
function written(k: string): number { const o: any = { get b(): any { return other(1, "s"); } }; if (typeof o[k] !== "number") return 0; const n: number = o[k]; return n; }
function defined(k: string): number { const o: any = {}; Object.defineProperty(o, "c", { get: () => other(1, "s") }); if (typeof o[k] !== "number") return 0; const n: number = o[k]; return n; }
console.log(shared("a"), written("b"), defined("c"));
export {};
