// open: 4:1, 4:1, 5:1, 5:1, 6:1, 6:1, 7:1, 7:1, 7:47, 7:82, 7:82, 7:95, 7:95
// as a library
// What such a map holds may be anything, and so may what stands on one that nobody has asked.
export function held(m: unknown): string { if (m instanceof Map) return m.get("a"); return ""; }
export function each(m: unknown): string { if (m instanceof Set) for (const x of m) return x; return ""; }
export function other(m: unknown): string { if (!(m instanceof Error)) return (m as any).message; return m.message; }
export function entry(m: any): string { const x: Map<string, string> = m; return x.has("a") ? x.get("a")! : ""; }
