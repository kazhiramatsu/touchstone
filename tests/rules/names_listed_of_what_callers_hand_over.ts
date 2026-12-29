// open: 10:38, 10:109, 11:38, 11:107, 12:14, 12:23, 12:74, 12:113, 12:128, 13:14, 13:131, 13:145, 14:113, 15:91
// as a library
// What stands under a name that was listed of what a caller hands over is something that its type says, as long as no code of theirs, which
// may delete it, runs in between.
type Texts = Record<string, string>;
export const loop = (o: Texts): string[] => { const out: string[] = []; for (const k of Object.keys(o)) out.push(o[k]!); return out; };
export const within = (o: Texts): string[] => { const out: string[] = []; for (const k in o) out.push(o[k]!); return out; };
export const map = (o: Texts): string[] => Object.keys(o).sort().map((k) => o[k]!);
export const inside = (o: { in: Texts }): number => { let n = 0; for (const k of Object.keys(o.in)) n += o.in[k]!.length; return n; };
export const called = (o: Texts, f: (s: string) => void): void => { for (const k of Object.keys(o)) { const s: string = o[k]!; f(s); } };
export const mapped = (o: Texts, f: (s: string) => string): string[] => Object.keys(o).map((k) => { const s: string = o[k]!; return f(s); });
export const chosen = (o: Texts, f: (s: string) => boolean): string[] => Object.keys(o).filter((k) => f(k)).map((k) => { const s: string = o[k]!; return s; });
export const later = (o: Texts): (() => string)[] => { const out: (() => string)[] = []; for (const k of Object.keys(o)) out.push(() => { const s: string = o[k]!; return s; }); return out; };
export const inCalled = (o: { in: Texts }, f: () => void): void => { for (const k of Object.keys(o.in)) { const s: string = o.in[k]!; f(); void s; } };
export const more = (o: { a: string }): void => { for (const k of Object.keys(o)) { const s: string = (o as any)[k]; void s; } };
