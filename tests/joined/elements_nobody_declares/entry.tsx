// open: h.ts:2:8, entry.tsx:7:7, entry.tsx:8:13
/** @jsx h */
// Where no `JSX` says what an element is TypeScript takes it for anything, whatever the function says that it gives.
import { h } from "./h.ts";
const e = <b a="1" />;
console.log(e.size);
const own = h("b", null);
console.log(own.size);
