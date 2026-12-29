// open: 10:14, 10:22, 10:132, 11:14, 11:23, 11:144, 12:14, 12:25, 12:171, 14:14, 14:24, 14:147, 15:175
// as a library
// The length of a list that callers hand over says as much as that of any other: it is one of the numbers from 0 on, and what is below it is there.
export const together = (xs: string[], ys: string[]): string => { let out = ""; if (xs.length !== ys.length) return out; for (let i = 0; i < xs.length; i++) { const y: string = ys[i]; out += y; } return out; };
export const copied = (xs: string[]): string => { const ys = xs.slice(); let out = ""; for (let i = 0; i < xs.length; i++) { const y: string = ys[i]; out += y; } return out; };
export const sought = (xs: string[], x: string): string => { const at = xs.indexOf(x); if (at === -1) return ""; const y: string = xs[at]; return y; };
export const middle = (xs: string[]): string => { const at = Math.floor(xs.length / 2); if (at >= xs.length) return ""; const y: string = xs[at]; return y; };
export const letters = (xs: string[], t: string): string => { const at = t.length; if (at >= xs.length) return ""; const y: string = xs[at]; return y; };
// what only has a length may have any, and what the module puts in place of a method gives anything
export const sized = (xs: string[], o: { length: number }): string => { const at = o.length; if (at >= xs.length) return ""; const y: string = xs[at]; return y; };
export const either = (xs: string[], o: string[] | { length: number }): string => { const at = o.length; if (at >= xs.length) return ""; const y: string = xs[at]; return y; };
export const replaced = (xs: string[], x: string): string => { const all = xs.concat(); all.indexOf = () => 7; const at = all.indexOf(x); if (at === -1) return ""; const y: string = all[at]; return y; };
// what callers do meanwhile
export const between = (xs: string[], x: string, turn: () => void): string => { const at = xs.indexOf(x); turn(); if (at === -1) return ""; const y: string = xs[at]; return y; };
export const shorter = (xs: string[], ys: string[]): string => { let out = ""; if (xs.length !== ys.length) return out; ys.pop(); for (let i = 0; i < xs.length; i++) { const y: string = ys[i]; out += y; } return out; };
