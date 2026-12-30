// open: 7:39, 7:74, 7:86, 13:60, 13:87, 15:38, 15:73, 15:85
// in part: 11:7, 11:28, 11:57
// as a library
/// <reference types="node" />
// `console.log(x)` asks x how it is to be shown, and callers may do that with whatever they have: also where nothing is ever thrown.
import { inspect, type InspectOptions } from "node:util";
class Shown { n: number | string = 1; [inspect.custom](): string { const s: string = this.n as string; return s; } }
export const shown = (): { n: number | string } => new Shown();
export class Known { x = 1; [Symbol.for("nodejs.util.inspect.custom")](depth: number, options: InspectOptions): string { return depth < 0 ? "Known" : `Known ${inspect(this.x, options)}`; } }
// (nobody is asked under symbols of the program's own)
const own = Symbol("own"), named = Symbol.for("named"), alike = Symbol.for("nodejs.util.inspect.custom");
export class Mine { [own](s: string): number { return s.length; } [named](s: string): number { return s.length; } both(): number { return this[own]("a") + this[named]("b"); } }
export const mine = (): { n: number } => ({ n: 1, [alike]: (depth: number): string => depth as unknown as string });
// (this one they never get, and so it is asked by itself)
class Kept { n: number | string = 1; [inspect.custom](): string { const s: string = this.n as string; return s; } }
const kept = new Kept();
export const uses = (): string => typeof kept.n;

console.log(new Known(), new Mine().both(), uses());
// nobody calls: 15:38
