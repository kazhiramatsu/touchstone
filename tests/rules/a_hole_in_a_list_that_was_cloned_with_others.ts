// open: 6:50
// The clone of an object has the holes of the arrays in it.
const xs: number[] = [1];
xs[2] = 3;
const copy: any = structuredClone({ in: { __proto__: { k: 1 }, xs } } as any);
for (const x of copy.in.xs.map(() => 1)) { const n: number = x; console.log(n); }
export { };
