// What a class below `Map` has by the methods of `Map`.
class Kept extends Map<string, number> { getOr(k: string): number { if (!this.has(k)) this.set(k, 0); const n: number = this.get(k)!; return n; } }
const kept = new Kept(); console.log(kept.getOr("a")); if (kept.has("b")) { const n: number = kept.get("b")!; console.log(n); }
export {};
