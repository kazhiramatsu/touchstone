// open: 8:83, 8:120, 11:37
// Whatever an object that is shown has in it is asked how it is to be shown, an array too that has been given something for that.
// How deep it may go is a number, or null.
import { inspect } from "node:util";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const inner: any = { [inspect.custom](depth: any): any { if (depth === null) used(new B() as any); if (depth > 0) used(new B() as any); return "inner"; } };
console.log([{ inner }]);
const list: any = [1];
list[inspect.custom] = () => { used(new B() as any); return "list"; };
console.log(list);
(inspect as any).defaultOptions = { depth: null };
console.log([{ inner }]);
