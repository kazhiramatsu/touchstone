// open: 8:46, 9:58, 11:43, 13:54, 21:34, 22:48, 24:51
// in part: 14:51, 15:42, 16:45, 20:39, 28:33
// as a library
// `x is T`: of an `x: T | undefined` that lets no undefined through it is a T, and where the type of x says nothing of a T nobody sees here whether it is
// one. That is proved in part at most.
export function isThere<T>(x: T | undefined): x is T { return x !== undefined; }
export function isNothing<T>(x: T | undefined | null): x is T { return x != null; }
export function saysSo<T>(x: T | undefined): x is T { return true; }
export function forgetsNull<T>(x: T | undefined | null): x is T { return x !== undefined; }
export function isWithout<T>(x: T): x is Exclude<T, undefined> { return x !== undefined; }
export function saysItIsWithout<T>(x: T): x is Exclude<T, undefined> { return true; }
export function assertThere<T>(x: T | undefined): asserts x is T { if (x === undefined) throw new Error("nothing"); }
export function assertsNothing<T>(x: T | undefined): asserts x is T { }
export function isObject<T = object>(x: unknown): x is T { return typeof x === "object" && x !== null; }
export function isListOf<T>(x: unknown): x is T[] { return Array.isArray(x); }
export function isNoError<T>(x: T | Error): x is T { return !(x instanceof Error); }
export function isFailure<T>(x: T | Error): x is Error { return x instanceof Error; }
export function hasName<T extends object>(x: T): x is T & { name?: unknown } { return true; }
export function isList<T>(x: T | T[]): x is T[] { return Array.isArray(x); }
export function isUndefined<T>(x: T): x is Extract<T, undefined> { return x === undefined; }
export function isMore<T>(x: T): x is T extends undefined ? never : T & { more: number } { return x !== undefined; }
export function hasIt<T extends object>(x: T): x is T & { name: unknown } { return "name" in x; }
export function isRight<T extends object>(x: T): x is T & Right { return x instanceof Right; }
export function isEither<T extends object>(x: T): x is T & Right { return x instanceof Right || x instanceof Left; }
export class Right { right = 1; }
export class Left { left = 1; }
export type Odd<T, U> = T extends U ? T & { more: number } : T;
export function isOdd<T>(x: T): x is Odd<T, undefined> { return true; }
