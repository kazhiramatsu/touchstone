// open: 6:12, 6:17, 6:17, 6:17, 6:59
// A clone of an array with a hole has one there too, and one that is undefined there is none.
export {};
const xs: number[] = [1];
xs[2] = 3;
for (const x of structuredClone(xs).map(() => 1)) { const n: number = x; console.log(n); }
