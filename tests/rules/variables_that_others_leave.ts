// A variable from outside of the function, or one that a function in it assigns, where nothing runs that assigns it behind the test.
type L = { v: number; next?: L };
let kept: L | undefined, sum = 0;
const none = (): void => {}, clear = (): boolean => { kept = undefined; return true; }, fill = (): void => { kept = { v: 1, next: { v: 2 } }; };
function a1(): number { return kept ? kept.v : 0; }
function a2(): number { if (!kept) return 0; none(); return kept.v; }
function a3(): L { if (!kept) kept = { v: 1 }; return kept; }
function a4(): L { return kept ??= { v: 1 }; }
function a5(): number { if (kept && kept.v > 0) { kept = { ...kept, v: kept.v + 1 }; return kept.v; } return 0; }
function a6(): number { while (kept) { sum += kept.v; kept = kept.next; } return sum; }
function a8(): number { let n = 0; for (const x of [1, 2]) { if (!kept) { clear(); continue; } n += kept.v + x; } return n; }
function a9(x: L | undefined): number { const no = (): void => { x = undefined; }; if (x) { const n = x.v; no(); return n; } return 0; }
function a10(): number { try { if (!kept) throw 1; return kept.v; } catch { return 0; } finally { clear(); } }
function a11(): number { if (!kept) { clear(); return 0; } return kept.v; }
type K = { k: "a"; a: number } | { k: "b" };
let which: K = { k: "a", a: 1 };
const swap = (): void => { which = which.k === "a" ? { k: "b" } : { k: "a", a: 2 }; };
const isA = (k: K): k is K & { k: "a" } => k.k === "a";
const b1 = (): string => (which.k === "a" ? which.a.toFixed() : ""), b2 = (): string => (isA(which) ? which.a.toFixed() : "");
function a13(): number { if (!kept) return 0; let n = 0; for (let i = 0; i < 2; i++) { if (n > 0) { kept = { v: n }; break; } n += kept.v; } return n; }
function a14(): number { if (kept === undefined) return 0; if (sum > 0) { if (kept.v > 5) return 1; none(); } return kept.v; }
function a16(): number { const n = (kept ??= { v: 1 }).v; none(); return n + kept.v; }
function a17(): number { kept ||= { v: 1 }; none(); kept &&= { v: kept.v + 1 }; return kept.v; }
let several: number | string | undefined;
function a15(): number { if (several === undefined) return 0; if (typeof several === "string") return several.length; return several.toFixed().length; }
let at: L = { v: 1 };
function b3(): number { if (at.next && at.next.v > 0) return at.next.v; return 0; }
function b4(): number { let last: number | undefined; [1, 2].forEach((x) => { last = x; }); if (last === undefined) return 0; none(); return last.toFixed().length; }
async function b5(): Promise<number> { await 0; if (kept) return kept.v; return 0; }
fill(); a1(); a2(); a3(); a4(); a5(); a6(); fill(); a8(); a9({ v: 1 }); a10(); fill(); a11(); b1(); b2(); swap(); b1(); b2(); swap(); fill(); a13(); a14(); a16(); a17(); clear(); a16(); clear(); a17(); several = 1; a15(); several = ""; a15(); several = undefined; a15(); b3(); at = { v: 1, next: { v: 2 } }; b3(); b4(); void b5();

export {};
