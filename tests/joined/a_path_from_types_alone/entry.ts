// no rule: entry.ts:6:23
// The path begins at a name that is there for its types alone: as a value there is nothing under it.
import type * as api from "./all.ts";
const a: api.inner.A = { a: "a" }; console.log(a.a);
// @ts-ignore
try { console.log(new api.inner.A()); } catch (e) { console.log((e as Error).name); }
