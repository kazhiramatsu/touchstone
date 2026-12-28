// Of what is taken for its types alone nothing runs.
import type { Told } from "./alone/back.js";
export class A { a = "a"; }
export function take(x: A): string { return x.a; }
const told: Told = take(new A());
console.log(told);
