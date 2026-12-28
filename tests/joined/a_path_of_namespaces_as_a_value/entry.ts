// no rule: entry.ts:3:1, entry.ts:4:14
// A path that ends at a module is that module as a value, as its name alone would be.
import * as api from "./all.ts";
const deep = api.inner.deep;
console.log(deep.one);
