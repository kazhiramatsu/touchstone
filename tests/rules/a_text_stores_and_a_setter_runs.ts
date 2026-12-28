// open: 5:1, 5:93, 8:1, 8:94
// An accessor that an object has itself runs as well.
const h: any = { a: 1 };
const d: any = { set b(_x: any) { h.a = "s"; } };
function stored(k: string): number { if (typeof h.a !== "number") return 0; d[k] = 1; const x: number = h.a; return x; }
console.log(stored(["b"].join("")));
const e: any = {}; Object.defineProperty(e, "c", { set() { h.a = "s"; } });
function defined(k: string): number { if (typeof h.a !== "number") return 0; e[k] = 1; const x: number = h.a; return x; }
h.a = 1; console.log(defined(["c"].join("")));
export {};
