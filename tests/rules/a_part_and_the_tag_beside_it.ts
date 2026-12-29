// as a library
// What `x.by` is counts together with what `x.op` is: neither of the two says enough by itself.
interface Add { op: "add"; by: { unit: "px"; n: number } }
const isAdd = (x: any): x is Add => x?.op === "add" && typeof x.by === "object" && x.by !== null && x.by.unit === "px" && typeof x.by.n === "number";
export const added = (x: unknown): number => (isAdd(x) ? x.by.n : 0);
