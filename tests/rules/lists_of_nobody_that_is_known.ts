// open: 6:1, 6:1, 6:55, 6:104, 6:104
/// <reference types="node" />
// as a library
// Of code that nobody knows nothing is taken for granted: its arrays may have a `join` of their own. (What Node has and there is no model for is such code.)
import { styleText } from "node:util";
export function joined(): string { const x: unknown = styleText("red", "a"); return Array.isArray(x) ? x.join() : ""; }
