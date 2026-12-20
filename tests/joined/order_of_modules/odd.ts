import { Even } from "./even.ts";
import { tell } from "./told.ts";
tell("odd")
export class Odd { n: number; constructor(n: number) { this.n = n; } next(): Even { return new Even(this.n + 1); } is(n: number): boolean { return n !== 0 && new Even(this.n).is(n - 1); } }
export const later = (e: Even): Even => e
