// open: 7:39, 8:39, 9:48, 10:52, 11:54, 12:64, 13:63, 14:39, 15:43, 16:42, 17:44, 18:45, 19:73, 20:70, 21:53, 22:61, 23:64, 24:56, 25:87, 26:38, 27:42, 28:52, 28:52, 29:63, 29:63, 30:101, 30:101, 31:96, 32:100, 33:47, 33:62, 33:62, 33:62, 34:57, 35:105, 36:17, 36:61, 36:61, 37:56, 37:56, 39:5, 40:45, 41:111, 42:26, 42:26, 43:108, 43:176, 52:68, 54:64, 62:60, 62:60, 62:61, 63:30, 64:55, 64:55
// A variable from outside of the function, or one that a function in it assigns: what a test has found holds until something runs that assigns it.
type L = { v: number; next?: L };
let kept: L | undefined, sum = 0;
const none = (): void => {}, clear = (): boolean => { kept = undefined; return true; }, fill = (): void => { kept = { v: 1, next: { v: 2 } }; };
const gone: (() => unknown)[] = [
  () => { if (kept) { clear(); return kept.v; } return 0; },
  () => { if (kept && clear()) return kept.v; return 0; },
  () => { if (kept) { kept = undefined; return kept!.v; } return 0; },
  () => { if (kept) { [kept] = [undefined]; return kept!.v; } return 0; },
  () => { if (kept) for (const _ of [1, 2]) { sum += kept.v; clear(); } return 0; },
  () => { if (kept) { for (kept of [undefined]) none(); return kept!.v; } return 0; },
  () => { if (kept) { [1].forEach(() => { clear(); }); return kept.v; } return 0; },
  () => { if (kept) { with1.g; return kept.v; } return 0; },
  () => { if (kept) { with1.s = 1; return kept.v; } return 0; },
  () => { if (kept) { `${with1}`; return kept.v; } return 0; },
  () => { if (kept) { new Clears(); return kept.v; } return 0; },
  () => { if (kept) { below[0]!.m(); return kept.v; } return 0; },
  () => { if (kept) { [2, 1].sort(() => { clear(); return 0; }); return kept.v; } return 0; },
  () => { if (kept) { new Promise((r) => { clear(); r(0); }); return kept.v; } return 0; },
  () => { if (kept) { JSON.stringify(with1); return kept.v; } return 0; },
  () => { if (kept) { for (const _ of with1) none(); return kept.v; } return 0; },
  () => { if (kept) { try { clear(); throw 1; } catch { return kept.v; } } return 0; },
  () => { if (kept) { try { clear(); } finally { sum = kept.v; } } return 0; },
  () => { if (kept) { { using _ = { [Symbol.dispose]: clear as () => void }; } return kept.v; } return 0; },
  () => { if (kept) return [clear(), kept.v]; return 0; },
  () => { if (kept) { gone[0]!(); return kept.v; } return 0; },
  () => { if (kept && kept.next) { fewer(); return kept.next.v; } return 0; },
  () => { if (kept) { kept.next = (fewer(), { v: 1 }); return kept.next!.v; } return 0; },
  () => { if (kept && kept.next) { const was = kept; other(); was.next = undefined; other(); return kept.next.v; } return 0; },
  () => { { using _ = { [Symbol.dispose]: clear as () => void }; if (!kept) return 0; } return kept.v; },
  () => { for (using _ of [{ [Symbol.dispose]: clear as () => void }]) if (!kept) return 0; return kept!.v; },
  () => { odd = { of: { n: 2 } }; turn(); if (odd.of) return odd.of.n.toFixed(); return 0; },
  () => { if (kept) for (const n of [1, 2, 3]) { sum += kept.v; clear(); if (n > 2) kept = { v: n }; } return 0; },
  () => { let x: L | undefined = kept; const no = (): void => { x = undefined; }; if (x) { no(); return x.v; } return 0; },
  () => { const { next } = kept!; fewer(); if (next) return kept!.next!.v; return 0; },
  () => { const n = kept?.next; fewer(); if (n) return kept!.next!.v; return 0; },
];
let odd: { of?: { n: number } } | undefined = { of: { n: 1 } };
const turn = (): void => { odd = { of: { n: "1" as unknown as number } }; };
function given(x: L | undefined = { v: 1 }): number { const no = (): void => { x = undefined; }; no(); return x.v; }
class Mine { constructor(readonly of: L) {} }
function caught(): void { try { throw new Error("a"); } catch (x) { const put = (): void => { x = new Mine(undefined as unknown as L); }; put(); if (x instanceof Mine) sum += x.of.v; } }
const fewer = (): void => { kept = { v: 3 }; };
let spare: L = { v: 4, next: { v: 5 } };
const other = (): void => { if (!kept) return; const was = kept; kept = spare; spare = was; };
class Clears { constructor() { clear(); } m(): void {} }
class Below extends Clears { m(): void { clear(); } }
const below: Clears[] = [new Below()];
class With { get g(): number { clear(); return 1; } set s(_: number) { clear(); } toString(): string { clear(); return ""; } toJSON(): number { clear(); return 1; } *[Symbol.iterator](): Generator<number> { clear(); yield 1; } }
const with1 = new With();
async function w1(): Promise<number> { if (kept) { await 0; return kept.v; } return 0; }
async function w2(): Promise<number> { if (!kept) await 0; else { const n = kept.v; await 0; return n; } return 0; }
function* w3(): Generator<number> { if (kept) { yield 1; yield kept.v; } }
type K = { k: "a"; a: number } | { k: "b" };
let which: K = { k: "a", a: 1 };
const swap = (): void => { which = { k: "b" }; }, back = (): void => { which = { k: "a", a: 1 }; };
const isA = (k: K): k is K & { k: "a" } => k.k === "a", isAndSwaps = (k: K): k is K & { k: "a" } => { swap(); return k.k === "a"; };
const kinds: (() => unknown)[] = [
  () => (which.k === "a" ? which.a.toFixed() : ""),
  () => (isA(which) ? which.a.toFixed() : ""),
  () => { const k = which.k; swap(); if (k === "a") return (which as { a: number }).a.toFixed(); return ""; },
  () => (isAndSwaps(which) ? which.a.toFixed() : ""),
  () => { switch (which.k) { case "a": swap(); return which.a.toFixed(); default: return ""; } },
];
for (const f of gone) { fill(); try { f(); } catch { } }
try { given(); } catch { }
try { caught(); } catch { }
for (const f of kinds) { back(); try { f(); } catch { } }
fill(); void w1().catch(none); clear(); fill(); void w2(); const it = w3(); it.next(); clear(); try { it.next(); } catch { }
export {};
