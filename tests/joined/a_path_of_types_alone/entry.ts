// no rule: entry.ts:3:1, entry.ts:6:23
// Where a part of the path is there for its types alone, nothing stands under it as the program runs.
import * as api from "./all.ts";
const a: api.inner.A = { a: "a" }; console.log(a.a);
// @ts-ignore
try { console.log(new api.inner.A()); } catch (e) { console.log((e as Error).name); }
