// open: 16:14, 16:21, 16:42, 17:14, 17:22, 17:44, 19:14, 19:21, 19:50, 20:14, 20:23, 20:46, 21:14, 21:21, 21:57
// as a library
// `{ name?: unknown }` asks nothing of what has properties: a `name` may be there or not, and be what it likes. So whatever TypeScript knows to have properties is one,
// a list and a function as well. (One that says what `name` is asks for more, and one that says that it is there.
// Only of a type that says what it has callers promise that it has nothing else there: `other`.)
export interface Named { name?: unknown }
export interface Told { name?: string }
export interface There { name: unknown }
export const plain = (x: { a: string }): Named => x;
export const any = (x: object): Named => x;
export const list = (x: string[]): Named => x;
export const pair = (x: [string, number]): Named => x;
export const called = (x: () => void): Named => x;
export const either = (x: { a: string } | { name: number }): Named => x;
export const both = (x: { a: string; b: number }): { a: string; name?: unknown } => x;
export const text = (x: object): Told => x as Told;
export const there = (x: object): There => x as There;
export const other = (x: { a: string }): Told => x;
export const none = (x: object | null): Named => x as Named;
export const listed = (x: string[]): Told => x as Told;
export const long = (x: object): { length?: number } => x as { length?: number };
