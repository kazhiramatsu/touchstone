// open: 5:116, 23:70, 24:14, 24:22, 25:14, 25:22, 28:92, 31:23, 31:23, 32:1, 32:1, 32:23, 32:81, 33:1, 33:1, 33:1, 34:1, 34:1, 34:88, 35:22, 36:1, 36:1, 37:1, 38:1, 38:1, 38:99, 40:14, 40:26, 40:98, 40:98
// in part: 12:33, 12:38
// as a library
// A constructor that a caller hands over: `new` makes of it what its type says, and it has the statics that its type names.
export class Shape { static readonly unit: number = 1; static made(): Shape { return new Shape("s"); } constructor(readonly name: string) { } }
interface Runs { run(): string }
interface Kind { new (): Runs; title: string }
declare class Outer { a: string }
export class Kinds {
  private readonly all = new Map<string, new () => Runs>();
  add(k: string, by: new () => Runs): void { this.all.set(k, by); }
  go(k: string): string { const by = this.all.get(k); return by ? new by().run() : ""; }
}
export const name = (by: new (s: string) => Shape): string => new by("a").name;
export const own = (by: typeof Shape): string => new by("a").name + String(by.unit) + by.made().name;
export const titled = (by: Kind): string => by.title + new by().run();
export const made = <T extends object>(by: new () => T): T => new by();
export const outer = (by: typeof Outer): string => new by().a;
export const first = (all: readonly (new () => Runs)[]): string => (all[0] ? new all[0]().run() : "");
export const back = (by: typeof Shape): typeof Shape => by;

// (what they are given has to be of its type, what comes of it is that and nothing else, and it may do anything that they can do)
export const given = (by: new (s: string) => Shape): Shape => new by(1 as any);
export const other = (by: new () => Runs): Shape => new by() as any;
export const never = (by: typeof Shape): typeof Kinds => by as any;
const left = ["a"];
export function cut(): void { left.length = 0; }
export function calls(by: new () => Runs): void { if (left.length === 1) { new by(); const a: string = left[0]; console.log(a); } }

// (what the program puts there stays: theirs may be the program's own)
export class Marked { static mark: string = "a"; static says(): string { return "b"; } }
export function marks(by: typeof Marked): string { (by as any).mark = 1; return Marked.mark; }
export class Told { static says(): string { return "b"; } }
export function replaced(by: typeof Told): string { (by as any).says = () => 1; return Told.says(); }
export class Known { static mark = "a"; }
export function marksUnsaid(by: new () => Known): string { (by as any).mark = 1; return Known.mark; }
export class Shown { shows(): string { return "a"; } }
export function changed(by: typeof Shown): string { (by.prototype as any).shows = () => 1; return new Shown().shows(); }
// (which of several signatures it is nobody says of a list that is spread)
export const severally = (by: { new (): Runs; new (s: string): Runs }, all: [string]): string => new by(...all).run();
