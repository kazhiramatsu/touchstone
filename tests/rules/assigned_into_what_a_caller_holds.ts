// open: 6:22, 6:110, 6:134, 6:164, 7:22, 7:110, 7:158
// as a library
// What a caller's thing gets under a name that no type tells of may stand where its own type says something else.
interface Bag { [name: string]: bigint | undefined; x: bigint }
interface One { x: bigint }
export function wide(dst: Bag): bigint { const h: One = { x: 1n, y: 2 } as any; Object.assign(dst, h); const y: bigint | undefined = dst.y; console.log(y); return dst.x; }
export function held(dst: Bag): bigint { const h: One = { x: 1n, y: 2 } as any; Object.assign(dst, h); const c: { y?: bigint } = dst; console.log(c); return dst.x; }
