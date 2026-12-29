// What the library's own methods do to nothing else, they do not either where the program has something of its own under a name out of a text of
// JSON, which may say `prototype`: nobody puts another `prototype` in place of that of `Map` or of `Headers`.
class Made { static size = 1; }
const key = JSON.parse('"size"') as string; const open: Record<string, unknown> = Made as unknown as Record<string, unknown>; console.log("prototype".length, typeof open[key], new Headers());
interface Named { name?: string }
const kept = new Map<string, number>(); kept.set("a", 1);
function asked(o: Named): number { if (o.name === undefined) return 0; kept.get("x"); return o.name.length; }
function cut(o: Named): number { if (o.name === undefined) return 0; const s = "abc".slice(1); return o.name.length + s.length; }
function stored(o: Named): number { if (o.name === undefined) return 0; kept.set("x", 1); return o.name.length; }
const some: any = kept.size < 9 ? kept : kept.size < 10 ? [1] : { a: 1 };
function loose(o: Named): number { if (o.name === undefined) return 0; some.get("x"); return o.name.length; }
console.log(loose({ name: "a" }), loose({}), asked({ name: "a" }), asked({}), cut({ name: "a" }), cut({}), stored({ name: "a" }), stored({})); const later: Named = { name: "b" }; later.name = undefined; console.log(asked(later), loose(later));
export {};
