// as a library
// What a promise of a caller's gives may be a union that the module tells apart by a name.
export async function later(load: () => Promise<{ a: string; c: 1 } | { b: number }>): Promise<number> { const x = await load(); return "a" in x ? x.c : x.b; }
