// open: 6:1, 6:1, 6:106
// in part: 6:45, 6:49, 6:86, 6:118
// as a library
// What has the methods of a map says what it likes, though the program takes it for one.
type Like = { has(k: string): boolean; get(k: string): number | undefined };
export function of(o: Like): number { const m = o as any as Map<string, number>; if (m.has("a")) { const n: number = m.get("a")!; return n; } return 0; }
export function some(m: Map<string, number>): number { if (m.has("a")) { const n: number = m.get("a")!; return n; } return 0; }
