// What is undefined in an array is no hole in a clone of it.
export {};
const ys: any = structuredClone([1, undefined]);
if (Array.isArray(ys)) for (const y of ys.map(() => 1)) { const n: number = y; console.log(n); }
