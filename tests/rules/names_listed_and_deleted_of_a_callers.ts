// open: 4:141
// as a library
// Two things that callers hand over may be one: what is deleted of the one is gone in the other.
export const cut = (o: Record<string, string>, p: Record<string, string>): void => { for (const k of Object.keys(o)) { delete p["a"]; const s: string = o[k]!; void s; } };
