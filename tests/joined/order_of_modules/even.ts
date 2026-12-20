import { Odd } from "./odd.ts";
import { tell } from "./told.ts";
tell("even")
export class Even { n: number; constructor(n: number) { this.n = n; } next(): Odd { return new Odd(this.n + 1); } is(n: number): boolean { return n === 0 || new Odd(this.n).is(n - 1); } }
