// no rule: entry.ts:7:16, entry.ts:7:20, entry.ts:10:16, entry.ts:10:20, entry.ts:13:19, entry.ts:13:23
// A name that is imported for its type alone is not there as a value: what JavaScript finds under it is a global, or nothing.
import type { Set } from "./types.ts";
import type * as types from "./types.ts";
import { type Map } from "./types.ts";
// @ts-ignore
const s: any = new Set(), x: Set = s;
console.log(x.a, s.size);
// @ts-ignore
const m: any = new Map(), y: Map = m;
console.log(y.a, m.size);
// @ts-ignore
try { console.log(new types.Set()); } catch (e) { console.log((e as Error).name); }
