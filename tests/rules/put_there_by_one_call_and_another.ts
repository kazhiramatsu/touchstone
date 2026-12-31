// open: 5:1, 5:1, 5:130, 5:131, 6:1, 6:1, 6:90, 6:91
// as a library
// What is put into an object by a second call may have something under a name that only the first one's type tells of.
interface Cell { x: bigint }
export function both(c: Cell, d: { y: bigint }): bigint { const e: object = {}; Object.assign(e, c); Object.assign(e, d); return (e as Cell).x; }
export function one(c: Cell): bigint { const e: object = {}; Object.assign(e, c); return (e as Cell).x; }
