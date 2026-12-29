// open: 14:1, 14:1, 15:1, 15:1
/// <reference types="node" />
// in part: 11:77, 13:93
// as a library
// What callers hand over may say itself how it is printed, and what a module keeps for later may be theirs.
import * as path from "node:path";
export class Node { id: string | undefined = "a"; }
let last: Node | undefined;
export function keep(n: Node): void { last = n; }
export function forget(): void { if (last) last.id = undefined; }
export function timer(n: Node): string { if (n.id === undefined) return ""; setTimeout(() => { n.id = undefined; }, 1); return n.id; }
export function joined(n: Node): string { if (n.id === undefined) return ""; path.join("a", n.id); return n.id; }
export function handed(n: Node, f: () => void): string { if (n.id === undefined) return ""; setTimeout(f, 1); return n.id; }
export function called(n: Node, f: () => void): string { if (n.id === undefined) return ""; f(); return n.id; }
export function printed(n: Node, x: unknown): string { if (n.id === undefined) return ""; console.log(x); return n.id; }
export function counted(n: Node): string { if (n.id === undefined) return ""; console.log("a", 1); return n.id; }
