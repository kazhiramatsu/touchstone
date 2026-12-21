import { fromA } from "./a.ts";
import { box, A } from "./shared.ts";
export type T = number;
export function runB() { return fromA; }
if (!(box.v instanceof A)) throw new Error("not A");
