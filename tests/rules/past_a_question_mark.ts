// open: 13:92, 13:92, 13:93, 18:42, 18:42, 19:54, 20:43, 21:54, 21:54, 22:54, 23:41, 23:41, 24:55, 24:55, 25:40, 25:40, 26:34, 26:34, 27:51
// Where `x?.k` has given something else than undefined there is an x, and what it gave is `x.k`.
type L = { v: number; next?: L; of?: number | string | null };
const none = (): void => {}, isOne = (c: L | undefined): c is L & { next: L } => c?.next?.v === 1;
function a1(c: L | undefined): number { if (c?.next) return c.next.v; return 0; }
function a2(c: L | undefined): number { if (!c?.next) return 0; none(); return c.next.v; }
function a3(c: L): number { if (c.next?.next) return c.next.next.v; return 0; }
function a4(c: L | undefined): number { if (c?.next?.next) return c.next.next.v + c.next.v + c.v; return 0; }
function a5(c: L | undefined): string { return typeof c?.of === "string" ? c.of.toUpperCase() : c?.of ? c.of.toFixed() : ""; }
function a6(c: L | undefined): number { if (c?.next != null) return c.next.v; return 0; }
function a7(c: L | undefined): number { return c?.next === undefined ? 0 : c.next.v; }
function a8(c: L | undefined): number { if (c?.next?.v === 1) return c.next.v; return 0; }
function a9(c: L | undefined): number { switch (typeof c?.next?.v) { case "number": return (c as Required<L>).next.v; default: return 0; } }
function a10(c: L | undefined): number { return isOne(c) ? c.next.v : 0; }
function a11(c: L | undefined): number { return c?.["next"] && c.next.next ? c.next.next.v : 0; }
// and here nothing is known, or not any more
const gone: ((c: L | undefined) => unknown)[] = [
  (c) => { if (c?.next) return 0; return c!.next!.v; },
  (c) => { if (c?.next) { c.next = undefined; return c!.next!.v; } return 0; },
  (c) => { if (c?.next) { drop(c); return c.next.v; } return 0; },
  (c) => { if (c?.next?.next) { drop(c.next); return c.next.next.v; } return 0; },
  (c) => { if (c?.next?.next) { c = { v: 1 }; return c.next!.v; } return 0; },
  (c) => { if (c?.next?.v !== 1) return c!.next!.v; return 0; },
  (c) => { if (typeof c?.next === "undefined") return c!.next!.v; return 0; },
  (c) => { if (c?.next == null) return c!.next!.v; return 0; },
  (c) => { if (!isOne(c)) return c!.next!.v; return 0; },
  (c) => { if (c?.next && (drop(c), true)) return c.next.v; return 0; },
];
const drop = (c: L): void => { c.next = undefined; };
const all = (): (L | undefined)[] => [undefined, { v: 1 }, { v: 1, next: { v: 1 }, of: 1 }, { v: 1, next: { v: 2, next: { v: 3 } }, of: "a" }, { v: 1, of: null }];
for (const f of [a1, a2, a4, a5, a6, a7, a8, a9, a10, a11]) for (const c of all()) f(c);
for (const c of all()) if (c) a3(c);
for (const f of gone) for (const c of all()) try { f(c); } catch { }
export {};
