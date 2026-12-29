// open: 6:36, 7:1, 7:1, 7:79, 10:15, 11:1, 11:1, 11:72
/// <reference types="node" />
// as a library
// Of a class of the program's that is below one of Node's own nothing says what is above it: what callers hand over as the one may be an instance of the other.
import { EventEmitter } from "node:events";
class Named extends EventEmitter { by = 1; }
export function wrong(e: EventEmitter): string { return e instanceof Named ? (e.by as any) : ""; }
// (and none is an instance of a class that has nothing to do with it)
declare class Shape { name: string }
class Other { by = 1; }
export function never(s: Shape): string { return s instanceof Other ? (s.by as any) : ""; }
