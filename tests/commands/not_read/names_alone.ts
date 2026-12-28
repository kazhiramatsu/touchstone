// These are the program's own, or names of something else.
declare const module: { a: 1 };
export class A { a = "a"; }
export function take(x: A): string { return x.a; }
function require(name: string): string { return name; }
const told: typeof module = { a: 1 }, o = { module: take(new A()) };
console.log(require("./alone/back.js"), told.a, o.module);
