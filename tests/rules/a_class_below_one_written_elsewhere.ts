// open: 7:1, 7:1
/// <reference types="node" />
// as a library
// What callers hand over as one of Node's own may be an instance of a class of the program's below it.
import { EventEmitter } from "node:events";
class Named extends EventEmitter { by = 1; }
export function wrong(e: EventEmitter): string { return e instanceof Named ? (e.by as any) : ""; }
// (and none is an instance of a class that has nothing to do with it)
declare class Shape { name: string }
class Other { by = 1; }
export function never(s: Shape): string { return s instanceof Other ? (s.by as any) : ""; }
// nobody calls: 6:1, 10:1
