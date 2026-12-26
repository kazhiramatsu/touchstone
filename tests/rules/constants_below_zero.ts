// open: 4:7, 4:26, 4:46, 5:7, 7:7, 7:29
// `-1` is a number that is known, as 1 is; `-0` has no text of its own.
const a: -1 = -1 as any, b: -2n = -2n as any, c: 0n = -0n as any, d: -6 = ~5 as any, e: -1 | 0 | 1 = (Math.random() < 0.5 ? -1 : 1) as any;
const f: -1 = -2 as any, g: 1n = -1n as any, h: 1 = -1 as any, i: 1_0n = 10n as any, j: -1_0n = -10n as any;
const k: 0 = -0 as any;
let l = 1;
const m: 0 | 2 = -l as any, n: -1 = l-- as any;
