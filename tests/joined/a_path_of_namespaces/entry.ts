// open: entry.ts:7:7, entry.ts:7:48
// A module that another hands on as a thing of its own is reached by a path, and what the path ends at has its own name here.
import * as api from "./all.ts";
import { inner as mine } from "./all.ts";
const a: api.inner.A = new api.inner.A(), b: api.inner.deep.B = new api.inner.deep.B();
console.log(a.a, b.b, mine.deep.one, api.inner.deep.one + 1, api.inner.made().a);
const wrong: api.inner.A = api.inner.deep.any, kind: typeof api.inner.deep.one = api.inner.deep.any; console.log(wrong, kind);
const { length } = api.inner.deep.word, all = { word: api.inner.deep.word, api: 1 }; console.log(length, all.word, all.api);
