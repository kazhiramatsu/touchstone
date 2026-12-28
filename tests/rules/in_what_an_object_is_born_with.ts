// open: 11:14, 11:15, 11:66, 11:78, 12:7, 14:15, 14:16, 14:67, 14:79, 15:7, 16:16, 16:17, 16:68, 16:80, 17:7, 19:60, 21:59, 23:14, 23:66, 24:35, 26:105, 27:74
// `in` tells the members of a union apart: what an object is born with it has, until that is deleted.
type X = { a: number } | { b: string };
const told = (x: X): string => { if ("a" in x) { const n: number = x.a; return String(n); } const s: string = x.b; return s; };
const other = (x: X): string => { if (!("a" in x)) return x.b; return x.a.toFixed(); };
console.log(told({ a: 1 }), told({ b: "x" }), other({ a: 1 }), other({ b: "x" }));
class P { p = 1; } class Q { q = "q"; }
const fields = (x: P | Q): string => ("p" in x ? x.p.toFixed() : x.q); console.log(fields(new P()), fields(new Q()));
const lists = (x: [number] | [number, string]): string => ("1" in x ? x[1] : x[0].toFixed()); console.log(lists([1]), lists([1, "x"]));
// one that is deleted
const gone = (x: X): string => { if ("a" in x) return "a"; const s: string = x.b; return s; };
const mine: X = { a: 1 }; delete (mine as any).a; console.log(gone(mine), gone({ b: "x" }));
// one whose name nobody knows, one that a setter took the place of, and one that code from outside has got hold of
const taken = (x: X): string => { if ("a" in x) return "a"; const s: string = x.b; return s; }, k: any = ["a"].join("");
const yours: X = { a: 1 }; delete (yours as any)[k]; console.log(taken(yours));
const theirs = (x: X): string => { if ("a" in x) return "a"; const s: string = x.b; return s; };
const given: X = { a: 1 }; new (Function as any)("x", "delete x.a")(given); console.log(theirs(given));
// a list that gets shorter
const short = (x: any): void => { if (!("1" in x)) { const s: string = x; console.log(s); } }, list = [1, 2]; list.pop(); short(list);
const long = (x: any): void => { if (!("1" in x)) { const s: string = x; console.log(s); } }; long([1, 2]);
const none = (x: any): void => { if (!("0" in x)) { const s: string = x; console.log(s); } }, all = [1, 2]; all.length = 0; none(all);
// what a class has that hands itself on before all its fields are there
const seen = (x: any): number => { if ("l" in x) return 1; const n: number = x.e; return n; };
class Late { e: any = seen(this); l = 1; } console.log(new Late().e);
// what an object may have, and one that inherits it
const some: { a?: number } = Date.now() > 0 ? { a: 1 } : {}; if (!("a" in some)) { const s: any = some, o: string = s; console.log(o); }
const below: any = Object.create({ a: 1 }); if (!("a" in below)) { const o: string = below; console.log(o); }
