// open: 5:55, 7:42, 7:84
// as a library
// A class whose instances callers hand over has them alone: a proxy of the module's own is none (there is one type for both). One that nobody
// outside gets hold of has both.
export class Box { a = 1; get next(): number { return this.a + 1; } }
export const read = (b: Box): number => b.next;
export const own = (): number => { const b: Box = new Proxy(new Box(), {}); return b.a; };
class Mine { a = 1; get next(): number { return this.a + 1; } }
export const mine = (): number => { const m: Mine = new Proxy(new Mine(), { get: (o, k, r) => Reflect.get(o, k, r) }); return m.next + m.a; };
