/// <reference types="node" />
import type { Stats } from "node:fs";
export type { Stats } from "node:fs";
export { join as joined, type ParsedPath } from "node:path";
export * from "node:url";
export * as system from "node:os";
export const sizeOf = (s: Stats): number => s.size;
