// open: 9:14, 14:14, 14:24, 14:38, 15:14, 15:24, 15:38, 16:14, 16:23, 16:37, 19:1, 19:1, 19:69, 20:14, 20:23, 20:37
// in part: 11:99, 12:106, 13:60
// as a library
// What callers get as `T extends string ? Thing : U` may be a Thing to them, though TypeScript says of it no more than `unknown`. So it is with `{ a: Thing; b: U }[K]`.
class Thing { n: number | string = 1; }
class Other { n: number | string = 1; }
class Kept { n: number | string = 1; }
export class Box<T> { constructor(readonly v: T) {} }
class Deep { n: number | string = 1; }
const one = new Thing(), two = new Other(), three = new Kept(), four = new Deep();
export function condition<T, U>(_t: T, _u: U): Box<T extends string ? Thing : U> { return new Box(one as unknown as (T extends string ? Thing : U)); }
export function under<U, K extends "a" | "b">(_u: U, _k: K): Box<{ a: Other; b: U }[K]> { return new Box(two as unknown as { a: Other; b: U }[K]); }
export function unknown<U>(_u: U): Box<U> { return new Box(three as unknown as U); }
export const ofThing = (): number => one.n as number;
export const ofOther = (): number => two.n as number;
export const ofKept = (): number => three.n as number;
// (one that asks itself again, of more each time, has no end)
type Endless<T, X> = T extends string ? X : T extends { a: infer U } ? Endless<U, Box<X>> : never;
export function endless<T>(_t: T): Endless<T, { d: Deep }> { return { d: four } as unknown as Endless<T, { d: Deep }>; }
export const ofDeep = (): number => four.n as number;
