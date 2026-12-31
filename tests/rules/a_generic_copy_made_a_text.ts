// open: 5:36, 5:61, 6:22, 6:23, 6:52
// as a library
// A copy of what a caller chooses the type of may have a way of its own to be made a text: that is the caller's code, and whatever has gone out is in its hands.
interface A { a: string }
export const texts = <T extends A>(x: T): string => `${{ ...x }}`;
export const other = (x: { c: bigint }): bigint => x.c;
