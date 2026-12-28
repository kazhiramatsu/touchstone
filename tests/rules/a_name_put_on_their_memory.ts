// open: 3:1, 3:1, 3:139, 4:1, 4:1, 4:146
// as a library
export function memory(o: { p: ArrayBuffer }): string | undefined { const x: { p: ArrayBuffer | string } = o; (x.p as any).foo = 1; const s: string | undefined = (o.p as any).foo; return s; }
export function bytes(o: { p: Uint8Array }): string | undefined { const x: { p: Uint8Array | string } = o; Object.assign(x.p, { bar: 1 }); const s: string | undefined = (o.p as any).bar; return s; }
