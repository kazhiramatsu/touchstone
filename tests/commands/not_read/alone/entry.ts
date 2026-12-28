// The same of a program that is one module.
import { type Told, tell } from "./back.js";
export class A { a = "a"; m(): string { return "m"; } }
export enum E { one = 1 }
export let last: A = new A();
export function take(x: A): void { last = x; }
const told: Told = tell(), mine = (x: A): string => x.a, one: number = E.one, by = A.prototype;
console.log(told, typeof last.a, mine(new A()), one, typeof by, new A().m());
