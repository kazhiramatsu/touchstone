// open: 7:65
// as a library
// Whoever gets hold of a list of names may put another one into it.
const o: { [k: string]: number } = { a: 1 };
export const names = Object.keys(o);
const mine = Object.keys(o);
export const sum = (): void => { for (const k of names) { const v: number = o[k]!; console.log(v); } for (const k of mine) { const w: number = o[k]!; console.log(w); } };
sum();
