// open: 20:59, 21:81, 22:56, 23:48, 24:45, 25:50, 25:50, 26:56, 27:44, 28:75, 29:83, 30:50, 30:50
// Where `x?.m()` or `x?.k > 1` has given something there was an x; what `m` has done since is another matter.
type L = { v: number; next?: L; text?: string; go?: () => number };
class Held { c: Held | undefined; v = 1; drop(): boolean { held.c = undefined; return true; } keep(): boolean { return true; } }
const held = new Held(), other = new Held();
const starts = (s: string | undefined): boolean => !!s?.startsWith("a"), isLong = (c: L | undefined): boolean => (c?.text?.length ?? 0) > 1;
function b1(s: string | undefined): number { return s?.startsWith("a") ? s.length : 0; }
function b2(s: string | undefined): number { if (!s?.includes("a")) return 0; return s.length; }
function b3(c: L | undefined): number { return c?.text?.startsWith("a") ? c.text.length + c.v : 0; }
function b4(s: string | undefined): number { if (s?.charAt(0) === "a") return s.length; return 0; }
function b5(s: string | undefined): string { if (typeof s?.at(0) === "string") return s.trim(); return ""; }
function b6(c: L | undefined): number { if (c?.next && c.next.v > 1) return c.next.v; if (c?.next?.v! > 0) return c.next.v; return 0; }
function b7(c: L | undefined): number { if (c?.text?.length! >= 1) return c.text.length; return 0; }
function b8(c: L | undefined): number { return c?.go?.() ? c.go() : 0; }
function b9(xs: number[] | undefined): number { return xs?.length ? xs.length : xs?.some((x) => x > 1) ? xs.length : 0; }
function b10(m: Map<string, L> | undefined): number { if (m?.has("a")) return m.size; const x = m?.get("a"); if (x) return x.v; return 0; }
function b11(): number { if (other.c?.keep()) return other.c.v; return 0; }
// and here nothing is known, or not any more
const gone: ((c: L | undefined, s: string | undefined) => unknown)[] = [
  () => { held.c = new Held(); if (held.c?.drop()) return held.c.v; return 0; },
  () => { held.c = new Held(); if ((held.c as Held | undefined)?.drop()) return held.c!.v; return 0; },
  (_, s) => { if (s?.startsWith("a")) return 0; return s!.length; },
  (_, s) => { if (s?.charAt(0) !== "a") return s!.length; return 0; },
  (_, s) => { if (!(s?.length! > 1)) return s!.length; return 0; },
  (c) => { if (c?.next?.v! < 2) return 0; return c!.next!.v; },
  (_, s) => { if (typeof s?.at(0) !== "string") return s!.length; return 0; },
  (c) => { if (c?.go?.()) return 0; return c!.go!(); },
  (_, s) => { if (starts(s)) return s!.length; return isLong(undefined) ? s!.length : 0; },
  (c) => { if (c?.text?.replace(/a/, () => { c = undefined; return ""; })) return c!.v; return 0; },
  (c) => { if (c?.next?.v! & 4) return 0; return c!.next!.v; },
];
const all = (): (L | undefined)[] => [undefined, { v: 1 }, { v: 1, next: { v: 1 }, text: "" }, { v: 1, next: { v: 4, next: { v: 3 } }, text: "abc", go: () => 1 }, { v: 1, text: "b", go: () => 0 }];
other.c = new Held();
for (const f of [b3, b6, b7, b8]) for (const c of all()) f(c);
for (const f of [b1, b2, b4, b5]) for (const s of [undefined, "", "a", "b"]) f(s);
for (const xs of [undefined, [], [1], [2]]) b9(xs);
for (const m of [undefined, new Map(), new Map([["a", { v: 1 }]])]) b10(m);
b11();
for (const f of gone) for (const c of all()) for (const s of [undefined, "", "a", "b"]) try { f(c, s); } catch { }
export {};
