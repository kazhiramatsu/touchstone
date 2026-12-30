// open: 4:108, 6:105, 7:106
// as a library
// What whoever calls the module hands over as a number may be 0.5 or -1. What the module itself hands over is what it is.
export function from(ts: readonly string[], i: number): string { let s = ""; while (i < ts.length) { const t: string = ts[i++]!; s += t; } return s; }
function within(ts: readonly string[], i: number): string { let s = ""; while (i < ts.length) { const t: string = ts[i++]!; s += t; } return s; }
const shown = (ts: readonly string[], i: number): string => { let s = ""; while (i < ts.length) { const t: string = ts[i++]!; s += t; } return s; };
const handed = (ts: readonly string[], i: number): string => { let s = ""; while (i < ts.length) { const t: string = ts[i++]!; s += t; } return s; };
export const all = (ts: readonly string[]): string => from(ts, 0) + within(ts, 0) + within(ts, 1) + shown(ts, 0) + handed(ts, 0);
export const lent = { handed };
export { shown };
