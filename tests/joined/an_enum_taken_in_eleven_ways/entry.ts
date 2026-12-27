// open: entry.ts:5:7, entry.ts:5:18, entry.ts:5:36, entry.ts:5:47, entry.ts:5:58, entry.ts:5:69, entry.ts:5:80, entry.ts:5:91, entry.ts:5:102, entry.ts:5:113, entry.ts:5:138
// Eleven ways to name a member of another module's enum in a type: each one is asked for, and none of them is lost in the one text.
import type { T1, T2, T3, T4, T5, T6, T7, T8, T9, T10, T11 } from "./asks.ts";
const n: any = JSON.parse("9");
const a: T1 = n, b: T2 = { v: n }, c: T3 = n, d: T4 = n, e: T5 = n, f: T6 = n, g: T7 = n, h: T8 = n, i: T9 = n, j: T10 = { 0: n, 1: n }, k: T11 = n;
console.log(a, b, c, d, e, f, g, h, i, j, k);
