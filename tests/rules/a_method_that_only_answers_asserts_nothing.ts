// open: 8:1, 8:1, 8:69
// as a library
// The type says that it `asserts x is Big`, and what stands there comes back with an answer instead: what it has asked is not so because of that.
interface Big { readonly big: true; readonly by: number }
const isBig = (x: unknown): x is Big => typeof x === "object" && x !== null && "big" in x && x.big === true && "by" in x && typeof x.by === "number";
class Checks { readonly big: (x: unknown) => asserts x is Big = (x: unknown): boolean => isBig(x); }
const checks: Checks = new Checks();
export function afterIt(x: unknown): number { checks.big(x); return x.by; }
afterIt({ big: true, by: 1 });
afterIt(1);
