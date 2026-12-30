// open: 12:1, 12:1, 12:42
// as a library
// `instanceof` says of a thing that it is a `Box` and not of what: whoever calls puts no text into one of a number then, nor into its list. What it says besides they may do.
export class Box<T> { n: number | string = 1; all: T[] = []; constructor(public v: T) {} put(x: T): void { this.v = x; this.all.push(x); } more(): T[] { return this.all; } clear(): void { this.n = "s"; } }
export function made(r: { n: number }): Box<{ n: number }> { return new Box(r); }
export function of<R extends { n: number }>(r: R): Box<R> { const b = new Box<R>(r); b.put(r); return b; }
const two = new Box<number>(1);
two.put(2);
export const hidden = (): object => two;
export function value(): number { return two.v; }
export function first(): number { return two.all[0] ?? 0; }
export function count(): number { return two.n as number; }
