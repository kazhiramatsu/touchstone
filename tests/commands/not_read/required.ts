// So may what is loaded by a `require` of Node's, which a program has that is translated for it as CommonJS.
declare const require: (name: string) => unknown;
export class A { a = "a"; }
export function take(x: A): string { return x.a; }
console.log(take(new A()), require("./alone/back.js"));
