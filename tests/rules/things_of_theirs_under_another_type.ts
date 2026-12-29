// open: 10:14, 10:24, 23:14, 23:22, 26:14, 26:22, 29:14, 29:21, 32:14, 32:25, 34:14, 42:14
/// <reference types="node" />
// in part: 9:14, 9:24, 14:14, 14:21, 24:14, 24:22, 34:14, 34:24, 36:14, 36:23, 37:14, 37:21
// as a library
// What callers hand over as one of the library's things is not another one, though nothing here names the class of either.
import type { EventEmitter } from "node:events";
import type { Server } from "node:http";
import type { Readable } from "node:stream";
export const pattern = (d: Date): RegExp => d as any;
export const address = (d: { at: Date }): { at: URL } => d as any;
export const same = (d: Date): Date => d;
export const wider = (e: TypeError): Error => e;
export const heard = (s: Server): EventEmitter => s;
export const read = (s: Server): Readable => s as any;
export const file = (f: File): Blob => f;
// Nor is an instance of a class that is written elsewhere one of another, but it is one of the classes above its own.
declare class Shape { name: string }
declare class Round extends Shape { r: number }
declare class Box<T> { held: T }
declare class Sealed<T> extends Box<T> { by: string }
declare class Pile<T> extends Box<T[]> { high: number }
export const above = (r: Round): Shape => r;
export const below = (s: Shape): Round => s as any;
export const dated = (s: Shape): Date => s as any;
export const held = (b: Sealed<string>): Box<string> => b;
export const other = (b: Sealed<string>): Box<number> => b as any;
export const through = <T>(b: Box<T>): Box<T> => b;
// (what a class makes of its parameters for the one above is not worked out)
export const pile = (p: Pile<string>): Box<string[]> => p;
interface Marked extends Shape { mark: 1 }
export const marked = (m: Marked): Shape => m;
export const unmarked = (s: Shape): Marked => s as any;
// What is in such a thing is what its type says, wherever it stands.
export const counted = (x: { of: Set<number> }): { of: Set<string> } => x as any;
export const listed = (x: { of: Set<number> }): { of: Iterable<number> } => x;
export const waited = (f: () => Promise<number>): (() => Promise<string>) => f as any;
export const gone = (x: Iterable<number>): Iterable<string> => x as any;
export const stepped = (x: Generator<number>): Iterator<number> => x;
export const kept = (x: { of: Map<string, Set<number>> }): { of: ReadonlyMap<string, ReadonlySet<number>> } => x;
// (of one that is made here it is asked where it is put and where it is taken out)
const own = new Set<number>([1]);
export const mine = (): { of: Set<number> } => ({ of: own });
export const wrong = (): { of: Set<string> } => ({ of: own as any });
