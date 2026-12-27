// no rule: 5:1
// as a library
// TypeScript calls it an error, and leaves the name in the module's exports all the same: whoever imports it gets nothing that anyone wrote.
class A { a = 1; }
export function f(x: A): void;
export const a = new A();
