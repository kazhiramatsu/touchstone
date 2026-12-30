// open: 4:1, 6:1, 6:1
// as a library
// A list that callers hand over has its own `every`, unless the program has put another there: that is called then, whatever tells of the list.
const state: { n: any } = { n: "a" };
export function equip(xs: unknown[]): void { xs.every = (): any => { state.n = 1; return true; }; }
export function ask(x: any): string { if (!Array.isArray(x.list) || typeof state.n !== "string") return ""; x.list.every(Boolean); return state.n; }
const list: unknown[] = [];
equip(list);
console.log(ask({ list }), state.n);
