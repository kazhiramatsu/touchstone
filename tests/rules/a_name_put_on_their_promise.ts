// open: 4:1, 4:1, 4:148
// as a library
// What the program puts on a promise of theirs that it has by one type is there by another too.
export function promise(o: { p: Promise<string> }): string | undefined { const x: { p: Promise<string | number> } = o; (x.p as any).foo = 1; const s: string | undefined = (o.p as any).foo; return s; }
