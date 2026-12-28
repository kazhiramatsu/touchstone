// A constant keeps what a condition said, and is asked instead of it.
class A { a = 1; }
class B { b = "x"; }
type S = { k: "a"; v: number } | { k: "b"; w: string };
function ofTypes(x: string | number, y: boolean): number {
  const is = typeof x === "string", no = !is, both = is && y;
  if (both) return x.length;
  while (no) return x;
  return no ? x : x.length;
}
function ofClasses(x: A | B): () => number { const isA = x instanceof A; return () => (isA ? x.a : x.b.length); }
function ofTags(x: S, xs: number[]): number[] { const isA: boolean = x.k === "a"; return xs.map((y) => (isA ? x.v + y : x.w.length)); }
function ofLists(x: string[] | string): number { const list = Array.isArray(x); if (!list) return x.length; return x.map((y) => y.length).length; }
function ofGuards(x: unknown): number { const isA = (y: unknown): y is A => y instanceof A, ok = isA(x); if (!ok) throw new Error("no A"); return x.a; }
function ofProperties(o: { readonly p?: string }): number { const has = o.p !== undefined && o.p !== ""; if (has) return o.p.length; return 0; }
function ofNames(m: Record<string, string>, k: string): number { const has = Object.hasOwn(m, k); return has ? m[k]!.length : 0; }
function ofMaps(m: Map<string, string>, k: string): number { const has = m.has(k); return has ? m.get(k)!.length : 0; }
function ofRounds(xs: (string | number)[]): number {
  let n = 0;
  for (const x of xs) { const is = typeof x === "string"; if (is) { n += x.length; continue; } n += x; }
  return n;
}
function ofAnother(x: string | undefined): number { const is = x !== undefined, too = is; const f = (): number => { const three = too && x!.length > 1; return three ? x!.length : 0; }; return f(); }
console.log(ofTypes("ab", true), ofTypes(3, true), ofTypes("abc", false), ofClasses(new A())(), ofClasses(new B())(), ofTags({ k: "a", v: 1 }, [1]), ofTags({ k: "b", w: "s" }, [1]), ofLists(["a"]), ofLists("abc"));
console.log(ofGuards(new A()), ofProperties({ p: "ab" }), ofProperties({}), ofNames({ a: "b" }, "a"), ofMaps(new Map([["a", "bc"]]), "a"), ofRounds(["ab", 3]), ofAnother("ab"), ofAnother(undefined));
// What has been stored since then is known better.
function stored(o: { p: string | number | undefined }): number { const has = o.p !== undefined; o.p = "ab"; if (has) return o.p.length; return o.p.length + 1; }
function twice(o: { p?: string | number }, f: () => void): number { const has = o.p !== undefined, is = typeof o.p === "string"; if (has && is) return (o.p as string).length; f(); if (typeof o.p === "string" && has) return o.p.length; return 0; }
function three(o: { p?: string | number }): number { const has = o.p !== undefined, no = typeof o.p !== "number", both = has && no; if (both) return (o.p as string).length; if (!(!has || typeof o.p === "string")) return o.p as number; return 0; }
function mixed(o: { p?: string | number }, y: boolean): number { const has = o.p !== undefined; if (y ? has && typeof o.p !== "number" : has && typeof o.p === "string") return (o.p as string).length; return 0; }
function deep(o: { p: { q?: string | number } }): number { const has = o.p.q !== undefined, no = typeof o.p.q !== "number", both = has && no; return both ? (o.p.q as string).length : 0; }
console.log(mixed({ p: "a" }, true), mixed({ p: 1 }, false), mixed({}, true), deep({ p: { q: 1 } }), three({ p: "a" }), three({ p: 1 }), three({}), deep({ p: { q: "ab" } }), deep({ p: {} }), stored({ p: 1 }), stored({ p: undefined }), twice({ p: "a" }, () => {}), twice({ p: 1 }, () => {}));
export {};
