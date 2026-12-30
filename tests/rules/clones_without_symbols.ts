// open: 7:14, 7:23, 7:46, 8:14, 8:23, 8:46
// in part: 5:7, 7:24, 8:24
// as a library
// Of what stands under a symbol there is no copy.
const mark: unique symbol = Symbol("mark");
export interface Marked { [mark]: number; a: number }
export const marked = (x: Marked): number => structuredClone(x)[mark];
export const beside = (x: Marked): number => structuredClone(x).a;

if (marked({ [mark]: 1, a: 1 }) !== undefined || beside({ [mark]: 1, a: 1 }) !== 1) throw new Error("not so");
