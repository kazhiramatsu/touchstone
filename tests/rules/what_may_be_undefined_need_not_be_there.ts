// open: 8:7
// first: 8:7
// `--first` does not ask an object for a name that may give undefined there: without it that is what the name gives.
type V = { v: number | undefined; w: string };
const x: V = { w: "a" } as any;
const n: number = x.v ?? 1;
console.log(n, x.w);
const y: string = 1 as any;
console.log(y);

export {};
