/// <reference types="node" />
// Both operands of `setIndex` are rewritten in one pass (operand 1 for `lstatSync`, operand 2 for `counts`): the final instructions stay in the tables.
import { lstatSync } from "node:fs";
const counts = new Uint32Array(8);
export function put(which: number, k: string | number, v: number): void {
  const target: unknown = which === 0 ? {} : which === 1 ? counts : lstatSync;
  (target as Record<string | number, unknown>)[k] = v > 3 ? v : { v };
}
