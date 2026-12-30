// open: 9:14, 9:24, 9:38
// in part: 8:93
// as a library
// `{ a: Other; b: U }[K]` may be an Other to whoever gets it, though TypeScript says of it no more than `unknown`: they store into it what the type of `n` lets them.
class Other { n: number | string = 1; }
class Kept { n: number | string = 1; }
const two = new Other(), three = new Kept();
export function under<U, K extends "a" | "b">(_u: U, _k: K): { a: Other; b: U }[K] { return two as unknown as { a: Other; b: U }[K]; }
export const ofOther = (): number => two.n as number;
export const ofKept = (): number => three.n as number;
