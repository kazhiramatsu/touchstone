export class A { a = 1; }
export function f(): number;
export function f(this: A): number { return 1; }
