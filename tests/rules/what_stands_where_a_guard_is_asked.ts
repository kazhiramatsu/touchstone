// open: 4:75, 4:75, 10:31, 12:73, 14:10, 18:14, 21:14, 24:41
// as a library
// The type says `x is T` of whatever stands there. What does so is found, and asked what it lets through, whether its own type says so or not.
const text = (x: any): boolean => typeof x === "string", any_ = (x: any): boolean => true;
export const right = text as any as (x: unknown) => x is string;
export const wrong = any_ as any as (x: unknown) => x is string;
// (something else is put in place of a method)
export class Kept { is(x: unknown): x is string { return typeof x === "string"; } }
export class Lost { was(x: unknown): x is string { return typeof x === "string"; } }
(Lost.prototype as any).was = () => true;
export class Named { has(x: unknown): x is string { return typeof x === "string"; } }
export function rename(k: string): void { (Named.prototype as any)[k] = () => true; }
export let later = (x: unknown): x is string => typeof x === "string";
later = (() => true) as any;
// What `bind` makes of one says what that says, if it hands on all that it gets.
export class Bound { constructor() { this.told = this.told.bind(this); } told(x: unknown): x is string { return typeof x === "string"; } }
const second = (a: unknown, b: unknown): boolean => typeof a === "string";
export const before = second.bind(null, "a") as any as (x: unknown) => x is string;
// And one of the library's says what the library says of it, and no more.
export const list: (x: unknown) => x is unknown[] = Array.isArray;
export const none: (x: unknown) => x is string = Boolean as any;
export const said: typeof Array.isArray = any_ as any;
// Of two arguments it is another one that the type tells of.
const first = (x: unknown, y: unknown): x is string => typeof x === "string" && y !== x;
export const one = first;
export const two = first as any as (x: unknown, y: unknown) => y is string;
