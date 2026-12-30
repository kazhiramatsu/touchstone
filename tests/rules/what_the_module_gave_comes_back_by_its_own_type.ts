// open: 5:1, 5:45, 5:86, 6:1, 6:46, 7:1, 7:49, 7:97, 8:22, 8:60, 8:97, 9:23, 9:68, 9:113, 10:1, 10:57, 10:114, 11:1, 11:45, 11:94, 12:1, 12:24, 12:46, 15:41, 15:50, 15:89, 17:47, 17:54, 17:119, 18:51, 18:57, 19:14, 19:23, 20:54, 20:61, 20:138, 21:62, 21:69, 21:161, 22:64, 22:71, 25:42, 25:50, 25:108, 26:1, 26:43, 26:81, 26:96, 26:143, 26:162
// as a library
// What callers hand over as a class of the module's, or as a list that they only read, may be what the module has given them. What it puts there itself stands in its own then.
type Any = string | number;
export class Stores { private x: Any = "a"; get(o: Stores): string { o.x = 1; return this.x as string; } }
export class Between { private x: Any = "a"; get(o: Between): string { if (typeof this.x !== "string") return ""; o.x = 1; return this.x; } }
export class Fills { private xs: Any[] = ["a"]; get(o: Fills): string { o.xs.unshift(1); return this.xs[0] as string; } }
export class Calls { private text(x: Any): string { return x as string; } get(o: Calls): void { o.text(1); } }
export class Itself { private static text(x: Any): string { return x as string; } get(o: typeof Itself): void { o.text(1); } }
export class Puts { private give(): Any { return "a"; } get(o: Puts): string { (o as any).give = () => 1; return this.give() as string; } }
export class ByAny { readonly b: Any = "a"; get(o: ByAny): string { (o as any).b = 1; return this.b as string; } }
export class Deletes { private y: Any = "a"; get(o: Deletes): Any { delete (o as any).y; return this.y; } }
export interface Fixed { readonly x: Any }
const mine: Fixed = { x: "a" }, put = (o: { x: Any }): void => { o.x = 1; };
export const fixed = (): Fixed => mine, change = (o: Fixed): string => { put(o); return mine.x as string; };
const xs: Any[] = ["a"], ys: string[] = ["a"], zs: string[] = ["a"], t: [Any, number] = ["a", 1], r: Record<string, Any> = { a: "a" }, d: Record<string, string> = { a: "a" };
export const list = (): readonly Any[] => xs, fill = (o: readonly Any[]): string => { (o as Any[]).unshift(1); return xs[0] as string; };
export const short = (): readonly string[] => ys, cut = (o: readonly string[]): string => { (o as string[]).pop(); return ys[0]!; };
export const tested = (o: readonly string[]): string => { if (zs.length === 0) return ""; (o as string[]).length = 0; return zs[0]!; }, those = (): readonly string[] => zs;
export const pair = (): readonly [Any, number] => t, swap = (o: readonly [Any, number]): string => { (o as [Any, number])[0] = 1; return t[0] as string; };
export const names = (): Readonly<Record<string, Any>> => r, name = (o: Readonly<Record<string, Any>>): string => { (o as Record<string, Any>)["a"] = 1; return r["a"] as string; };
export const lost = (): Readonly<Record<string, string>> => d, lose = (o: Readonly<Record<string, string>>, k: string): string => { delete (o as Record<string, string>)[k]; return d["a"]!; };
export interface Gives { give(): Any }
const gives: Gives = { give: () => "a" };
export const giver = (): Gives => gives, given = (o: Gives): string => { (o as any).give = () => 1; return gives.give() as string; };
export class Shut { static #n: Any = "a"; static #text(m: Any): string { return m as string; } static get(o: typeof Shut): string { o.#n = 1; o.#text(1); return Shut.#n as string; } }
