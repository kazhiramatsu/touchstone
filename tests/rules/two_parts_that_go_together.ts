// as a library
// Where both parts are of one kind or both of the other, what the thing is stays one of two, and is not each of the parts by itself.
type Pair = { a: { n: number }; b: { n: number } } | { a: { s: string }; b: { s: string } };
const isPair = (x: any): x is Pair => (typeof x?.a?.n === "number" && typeof x.b?.n === "number") || (typeof x?.a?.s === "string" && typeof x.b?.s === "string");
export const pair = (x: unknown): Pair | undefined => (isPair(x) ? x : undefined);
