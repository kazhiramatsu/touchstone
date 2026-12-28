// open: 14:15, 14:60, 14:77, 14:111, 18:75, 18:101, 26:58, 26:93, 29:34, 29:61
// What a function is called is a text, and how many parameters it has a number, whatever else is there under these names.
const lost = (...xs: any[]): any => xs[0];
class Shape { static made = 1; area(): number { return 1; } kind(): string { return this.constructor.name; } }
class Round extends Shape { override area(): number { return 3; } }
const twice = (x: number): number => x * 2, nameless = class { }, any: any = twice;
const called: string[] = [Shape.name, new Round().kind(), twice.name, nameless.name, any.name, any["name"], ((): void => { }).name];
const counts: number[] = [Shape.length, twice.length, any.length, function (...xs: number[]): number { return xs.length; }.length];
console.log(called.join(), counts.join());
// By a pattern, of a parameter that may be something else too, and of what a test says is a function.
const { name, length } = twice, title: string = name, many: number = length;
const size = (x: string | Function): number => x.length, sizeOf = <T extends Function>(x: T): number => x.length, titleOf = (x: object): string => (typeof x === "function" ? x.name : "none");
const ofAny = (x: unknown): string => (typeof x === "function" ? x.name : String(x)), made = <T extends new () => object>(c: T): string => c.name + String(new c());
const tell = (x: { name: string; at?: number }): string => x.name, count = (x: { length: number }): number => x.length, told: [string, number] = [tell(twice), count(twice)];
console.log(told.join(), title, many, size("abc"), size(twice), sizeOf(lost), titleOf(twice), titleOf({ }), ofAny(Round), ofAny(5), made(Round).length);
// What has a member of the name is asked for that.
const named: any = { name: 5, length: "long" }, held: any = lost(true) ? named : twice, one: string | number = held.name, other: string | number = held.length;
class Named { name = 7; length = "short"; } const its: any = new Named(), wrong: string = its.name, short: number = its.length, right: number = its.name;
console.log(one, other, wrong, short, right);
// Nothing can be stored there, and what another function gets from the program under other names is its own.
try { any.name = 6; } catch { console.log("no"); }
console.log(Reflect.set(twice, "length", "s"), any.name as string, any.length as number);
const more: any = Object.assign((x: string): string => x, { title: "t", size: 4 }), all: [string, number] = [more.name, more.length];
console.log(all.join(), more.title, more.size);
interface Tagged { (): number; tag?: string; readonly size: number; }
const tagged: any = Object.assign(() => 1, { size: 1 }), by: Tagged = tagged, tag: string = by.name;
console.log(tag);
// Of what the library gives by itself it is not known here.
const max: any = lost(Math).max, theirs: string = max.name, tested: string = typeof max === "function" ? max.name : "";
console.log(theirs, tested);
