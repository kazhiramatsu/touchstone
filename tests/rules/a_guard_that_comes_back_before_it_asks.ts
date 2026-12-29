// open: 6:14, 6:18, 6:54, 8:14, 8:18, 8:69, 10:14, 10:18, 10:71, 12:14, 12:18, 12:53, 14:14, 14:18, 14:69, 16:14, 16:18, 16:79, 18:14, 18:18, 18:69, 20:14, 20:18, 20:54, 22:14, 22:18, 22:50, 24:14, 24:18, 24:52, 26:14, 26:18, 26:54, 29:14, 29:18, 29:73
// as a library
// Nothing is known where the guard may have come to its end, or have said yes, without having asked.
type Titled = { title: string };
function early(x: any): x is Titled { for (const k of ["a", "b"]) { if (k === "a") return true; } return typeof x?.title === "string"; }
export const a = (x: unknown): string => (early(x) ? x.title : "");
function broken(x: any, n: number): x is Titled { switch (n) { case 1: if (typeof x === "number") break; if (typeof x?.title !== "string") return false; break; default: return false; } return true; }
export const b = (x: unknown, n: number): string => (broken(x, n) ? x.title : "");
function labelled(x: any, n: number): x is Titled { a: { if (n > 1) break a; if (typeof x?.title !== "string") return false; } return true; }
export const c = (x: unknown, n: number): string => (labelled(x, n) ? x.title : "");
function last(x: any): x is Titled { try { if (typeof x?.title !== "string") return false; } finally { return true; } }
export const d = (x: unknown): string => (last(x) ? x.title : "");
function inLoop(x: any, n: number): x is Titled { for (;;) { if (n !== 1) break; if (typeof x?.title !== "string") return false; n = 2; } return true; }
export const f = (x: unknown, n: number): string => (inLoop(x, n) ? x.title : "");
function comesBack(x: any, n: number): asserts x is Titled { if (typeof x?.title === "string") return; for (const k of [1, 2]) { if (k === n) return; } throw new Error("bad"); }
export const g = (x: unknown, n: number): string => { comesBack(x, n); return x.title; };
function orElse(x: any, n: number): x is Titled { if (typeof x?.title === "string") return true; do { if (n > 1) return !!n; n = 2; } while (n < 2); return false; }
export const h = (x: unknown, n: number): string => (orElse(x, n) ? x.title : "");
const isEither = (x: any): x is { a: string | number; k: "a" } => (typeof x?.a === "string" && x.k === "a") || typeof x?.a === "number";
export const i = (x: unknown): "a" => (isEither(x) ? x.k : "a");
const isOr = (x: any): x is { a: string | number; k: "a" } => typeof x?.a === "string" || (typeof x?.a === "number" && x.k === "a");
export const j = (x: unknown): "a" => (isOr(x) ? x.k : "a");
const isDeep = (x: any): x is { a: { n: string | number }; k: "a" } => (typeof x?.a?.n === "string" && x.k === "a") || typeof x?.a?.n === "number";
export const k = (x: unknown): "a" => (isDeep(x) ? x.k : "a");
const isDeepOr = (x: any): x is { a: { n: string | number }; k: "a" } => typeof x?.a?.n === "string" || (typeof x?.a?.n === "number" && x.k === "a");
export const l = (x: unknown): "a" => (isDeepOr(x) ? x.k : "a");
function verify(x: any, n: number): boolean { for (const k of [1, 2]) { if (k === n) return true; } if (typeof x?.title !== "string") throw new Error("no"); return false; }
function isVerified(x: any, n: number): x is Titled { verify(x, n); return true; }
export const m = (x: unknown, n: number): string => (isVerified(x, n) ? x.title : "");
