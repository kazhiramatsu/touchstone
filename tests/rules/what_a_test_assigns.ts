// A test of `x = v` tells of `x`, and an `x` that every way to a read gives something is never undefined there.
// in part: 5:89, 5:159, 5:165
export {};
const text = (n: number): string | null => (n > 0 ? "a" : null);
const all = (s: string): string[] => { const out: string[] = [], re = /(\w)(\d)?/g; let m: RegExpExecArray | null; while ((m = re.exec(s)) !== null) out.push(m[0], m[2] ?? "-"); return out; };
const some = (n: number): string => { let m: string | null; while (n-- > 0 && (m = text(n))) if (n === 1) return m; return "none"; };
const early = (n: number): string => { let m: string | null; if (n > 5 || (m = text(n)) === null) return "none"; return m; };
const down = (n: number): number => { let m: number; for (; (m = n--) > 0;) console.log(m); const last: number = m; return last; };
const later = (n: number): number => { let m: number; do n -= 2; while (!((m = n) < 0)); return m; };
const kept = (m: string | null): string => { if ((m ??= text(1)) !== null) return m; return "none"; };
const tells = (v: string | number): string => { let m: string | number; return typeof (m = v) === "string" ? m : m.toFixed(1); };
const nullish = (n: number): string => { let m: string | null | undefined; if ((m = text(n)) == null) return "none"; return m; };
const listed = (xs: Iterable<number>): number[] => { const out: number[] = [], it = xs[Symbol.iterator](); let r: IteratorResult<number>; while (!(r = it.next()).done) out.push(r.value); return out; };
type Part = { kind: "a"; a: number } | { kind: "b"; b: string };
const kind = (n: number): string => { let p: Part; if ((p = n > 0 ? { kind: "a", a: n } : { kind: "b", b: "x" }).kind === "a") return p.a.toFixed(1); return p.b; };
const isText = (x: unknown): x is string => typeof x === "string";
const guarded = (n: number): string => { let m: string | null; return isText(m = text(n)) ? m : "none"; };
const first = (xs: number[] | string): number => { let m: number[] | string; return Array.isArray(m = xs) ? m.length : m.charCodeAt(0); };
console.log(listed(new Set([1, 2])), kind(1), kind(0), guarded(1), guarded(0), first([1]), first("a"));
console.log(all("a1b"), some(3), some(0), early(1), early(9), down(2), later(3), kept(null), kept("b"), tells("t"), tells(1), nullish(1), nullish(0));
