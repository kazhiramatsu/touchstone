export class A { a = "a"; m(): string { return "m"; } }
export class B { b = 1; }
const seen: string[] = [];
export function take(x: A): string { seen.push(typeof x.a); return seen.join(); }
export default (x: A): string => inner(x);
function inner(x: A): string { return String(x.a); }
function mine(x: A): string { return x.a; }
console.log(mine(new A()));
