// open: 10:1, 10:1, 10:42, 12:1, 12:1, 12:43, 15:1, 15:1
// in part: 11:88, 13:96
// as a library
// What two type parameters are called is all the same, but not what stands beside them, or what they extend.
class Thing { n: number | string = 1; }
export class Box<T> { constructor(readonly v: T) {} }
export function any<R>(r: R): Box<R> { return new Box(r); }
const one = new Thing(), two = new Thing(), three = new Thing();
export function beside<R>(_: R): Box<Thing | R> { return new Box<Thing | R>(one); }
export function first(): number { return one.n as number; }
export function under<R extends { n: number | string }>(_: R): Box<R> { return new Box(two as unknown as R); }
export function second(): number { return two.n as number; }
export function read<R extends { readonly n: number | string }>(_: R): Box<R> { return new Box(three as unknown as R); }
export function third(): number { return three.n as number; }
export function text<R extends string>(_: R): Box<R> { return new Box(1 as any); }
