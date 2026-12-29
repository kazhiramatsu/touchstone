// open: 17:102, 17:107, 17:107, 18:63, 18:68, 18:68, 19:7, 19:149, 19:154, 19:154, 20:84, 20:89, 20:89, 21:7, 21:30, 21:79, 21:84, 22:88, 22:93, 23:51, 23:56, 23:56
// `Object.keys`, `Object.entries` and `for..in` give the names that the type of an object tells of one by one, and any text where it has something under another.
const sizes = { small: 1, large: 2 }, all = Object.keys(sizes) as (keyof typeof sizes)[];
for (const k of all) { const n: number = sizes[k]; console.log(k, n); }
type Shape = "circle" | "square";
const areas: Record<Shape, (n: number) => number> = { circle: (r) => r * r, square: (s) => s }, sums: Partial<Record<Shape, number>> = {};
for (const k of Object.keys(areas) as Shape[]) sums[k] = areas[k](3);
for (const [k, n] of Object.entries(sums) as [Shape, number][]) { const is: Shape = k; console.log(is, n); }
for (const k in sizes) { const is = k as keyof typeof sizes, n: number = sizes[is]; console.log(n); }
const below: { small?: number; large?: number; other?: number } = Object.create(sizes); below.other = 3;
for (const k in below) { const is = k as "small" | "large" | "other"; console.log(is); }
const total = <T extends { a: number; b: number }>(o: T): number => { let n = 0; for (const k of Object.keys(o) as ("a" | "b")[]) n += o[k]; return n; };
console.log(total({ a: 1, b: 2 }));
const names = <T extends { a?: number; b?: number }>(o: () => T): void => { for (const k of Object.keys(o()) as ("a" | "b")[]) console.log(k); }; names(() => ({ a: 1, b: 2 }));
const named = { a: 1, [Symbol.toStringTag]: "x" }; for (const k of Object.keys(named) as "a"[]) console.log(k);
// what the type does not tell of is listed too
const never: { a: number } = { a: 1, get never(): number { throw new Error("never"); } }; for (const k of Object.keys(never) as "a"[]) console.log(k);
const some: { a: number } = { a: 1, ...{ c: 2 } }; for (const k of Object.keys(some) as "a"[]) console.log(k);
const got: { a: number } = { get a(): number { return 1; }, get never(): number { throw new Error("never"); }, set put(v: number) { } }; for (const k of Object.keys(got) as "a"[]) console.log(k);
class Both { a = 1; also = 2; } const both: { a: number } = new Both(); for (const k of Object.keys(both) as "a"[]) console.log(k);
const math: { a?: number } = process.env as {}; for (const k in math) { const is = k as "a"; console.log(typeof is); }
const above: { a?: number } = Object.create({ up: 1 }); for (const k in above) { const is = k as "a"; console.log(is); }
const list = [1, 2] as { a?: number }; for (const k of Object.keys(list) as "a"[]) console.log(k);
export {};
