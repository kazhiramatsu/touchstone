/// <reference types="node" />
// as a library
// What callers hand over under a type of Node's is one of Node's: its methods are what they are there.
import type { Server } from "node:net";
let n: unknown = 0;
export function told(s: Server): void { if (n === 0) { s.on("close", () => { n = 1; }); } }
export function chained(s: Server): boolean { const all: unknown = s.once("close", () => { n = 2; }); return all === s; }
