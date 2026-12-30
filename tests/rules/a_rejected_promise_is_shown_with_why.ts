// open: 6:73, 10:75
/// <reference types="node" />
// in part: 10:7, 14:7
// What a promise has been rejected with Node shows with the promise: whatever that asks the thing for runs.
import { inspect } from "node:util";
class Told { static [Symbol.hasInstance](x: unknown): boolean { return (x as string) === ""; } }
const p = Promise.reject(Told);
p.catch(() => { });
console.error("%o", p);
const thing = { [inspect.custom](deep: unknown): string { return `thing ${deep as string}`; } }, all = [Promise.reject(thing)];
all[0]!.catch(() => { });
console.log(all);
// (nobody shows this one)
const other = { [inspect.custom](deep: unknown): string { return `other ${deep as string}`; } };
console.log(Object.keys(other).length);
