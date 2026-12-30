// open: 7:78, 9:14, 9:20, 9:87, 9:88, 10:92, 10:93
// as a library
// What the module has given out as an object may be a function all the same, and then callers hand over that one. So may what its type calls one, or tells nothing of.
interface Data { n: string }
interface Call { (): string; n: string }
export const data = (): Data => Object.assign((s: string) => s, { n: "x" });
export const of = (p: number | Data): string => typeof p === "object" ? "" : p.toFixed();
export interface Other { m: string }
export const all = (p: number | Other | Call): string => typeof p === "object" ? "" : (p as number).toFixed();
export const some = (p: number | { name: string }): string => typeof p === "object" ? "" : (p as number).toFixed();
console.log(of(1), of({ n: "a" }), all(2), some(3), data().n);
// nobody calls: 6:47
