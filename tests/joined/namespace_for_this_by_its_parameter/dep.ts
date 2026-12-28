export const a = 999;
export class A { a = 1; }
export function f(this: A) { return 1; }
export function g<T>(this: A, x: T) { return x; }
