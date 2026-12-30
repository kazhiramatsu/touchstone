// open: 7:18, 7:102, 9:16, 9:96, 10:17, 10:111
// What `x.a ??= v` asks for first it may ask of something that changes on the way, also where v is not worked out.
class Kept { m: string | null = "a"; q: string | null = "b"; }
const kept = new Kept();
const none = (): never => { throw new Error("none"); };
class Asked { get p(): string | null { kept.m = null; return "b"; } set p(v: string | null) { } }
const byGetter = (k: Kept, x: Asked): string => { if (k.m === null) return ""; x.p ??= none(); const n: string = k.m; return n; };
const given = (): Kept => { kept.m = null; return kept; };
const byCall = (k: Kept): string => { if (k.m === null) return ""; given().q ??= none(); const n: string = k.m; return n; };
const byStore = (k: Kept): string => { if (k.m === null) return ""; (kept.m = null, kept).q ||= none(); const n: string = k.m; return n; };
console.log(byGetter(kept, new Asked())); kept.m = "a";
console.log(byCall(kept)); kept.m = "a";
console.log(byStore(kept));
export {};
