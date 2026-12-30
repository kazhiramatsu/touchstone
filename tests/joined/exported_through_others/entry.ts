// open: further.ts:2:8, further.ts:2:8, further.ts:2:22, further.ts:4:14, further.ts:4:18, all.ts:2:8, all.ts:2:8, all.ts:3:16, all.ts:3:23, all.ts:3:32, all.ts:3:64, deep.ts:2:8, deep.ts:2:8, under.ts:2:8, under.ts:2:8, space.ts:2:8, space.ts:2:8, some.ts:2:8, some.ts:2:8, some.ts:3:1, some.ts:3:16, some.ts:5:8
// as a library
// Whoever imports the entry gets what the others export as well: all of it, or as a thing of its own, or a namespace of theirs.
export * from "./all.ts";
export * as under from "./under.ts";
import * as space from "./space.ts";
export { space };
export { a as other, default } from "./some.ts";
// nobody calls: class.ts:1:8, some.ts:5:17
