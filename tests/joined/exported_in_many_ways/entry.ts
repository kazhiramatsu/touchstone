// open: entry.ts:14:7, entry.ts:14:23, entry.ts:14:54, entry.ts:15:7, entry.ts:15:45
// What a module gives under other names, as its default, of another module, and all at once.
import Shape, { circle as round, count, grow, Square } from "./shapes.ts";
import make from "./maker.ts";
import thing from "./thing.ts";
import then, { after } from "./changes.ts";
import * as all from "./shapes.ts";
import { Shape as Again, Colour, default as Plain, inner } from "./index.ts";
const out: unknown[] = [], see = (x: Shape): void => { out.push(x.name); };
see(round); see(make("made")); see(new all.Square()); see(all.circle); see(new Again("again")); see(inner.deep);
out.push(count, all.count); grow(); out.push(count, all.count);
const c: Colour = Colour.red; out.push(c === Colour.red, Colour.blue, thing.n, new Plain("p").name, all.Square === Square);
out.push(then, after());
const wrong: Square = all.circle as Square; out.push(wrong.side);
const other: Shape = thing as any; out.push(other.name);
export default class { left: Shape = round; }
export { round as out };
console.log(out.join(" "));
