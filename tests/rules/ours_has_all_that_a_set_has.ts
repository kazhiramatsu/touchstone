// open: 26:1, 26:1, 26:1, 26:1, 26:1, 26:1, 27:1, 27:1
// in part: 18:12, 19:19, 20:17, 21:26
// as a library
// What callers hand over as a set may be a thing of the module's that is none, but has all that the type tells of.
let last: { a: string | number } | undefined;
const change = (): number => { if (last) last.a = 1; return 0; };
type X = { a: string | number };
export function put(x: X): string { last = x; return ""; }
class Few implements ReadonlySet<string> {
  readonly size = 0;
  readonly [Symbol.toStringTag] = "Few";
  has(_: string): boolean { change(); return true; }
  forEach(): void { }
  entries(): SetIterator<[string, string]> { return new Set<string>().entries(); }
  keys(): SetIterator<string> { return new Set<string>().keys(); }
  values(): SetIterator<string> { return new Set<string>().values(); }
  [Symbol.iterator](): SetIterator<string> { return new Set<string>().values(); }
  union<U>(other: ReadonlySetLike<U>): Set<string | U> { return new Set<string>().union(other); }
  intersection<U>(other: ReadonlySetLike<U>): Set<string & U> { return new Set<string>().intersection(other); }
  difference<U>(other: ReadonlySetLike<U>): Set<string> { return new Set<string>().difference(other); }
  symmetricDifference<U>(other: ReadonlySetLike<U>): Set<string | U> { return new Set<string>().symmetricDifference(other); }
  isSubsetOf(): boolean { return true; }
  isSupersetOf(): boolean { return true; }
  isDisjointFrom(): boolean { return true; }
}
export function few(): Few { return new Few(); }
export function fewer(x: X, s: ReadonlySet<string>): string { return typeof x.a === "string" && s.has("a") ? x.a : ""; }
