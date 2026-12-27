export class A { a = 1; }
export type T = A;
export const a = new A();
export function say(x: unknown): void { console.log(x); }
