// open: 6:30, 7:32, 9:37, 11:48, 12:34, 16:35, 20:40, 22:52, 24:135, 27:51, 32:22, 34:29
// in part: 31:44
// as a library
// Callers believe a function that says `x is T`: what it says yes to has to be one, and where the type of x tells what else it may be, what it says no to one of those.
interface U { n: number; s?: string | undefined }
export function isU(v: any): v is U { return typeof v === "object" && v !== null && typeof v.n === "number" && (v.s === undefined || typeof v.s === "string"); }
export function onlyU(v: any): v is U { return typeof v === "object" && v !== null && typeof v.n === "number"; }
export const text = (v: unknown) => typeof v === "string";
export const number = (v: unknown): v is string => typeof v === "number";
export function second(a: unknown, v: unknown): v is string { return typeof a === "string" && typeof v === "string"; }
export function first(a: unknown, v: unknown): v is string { return typeof a === "string"; }
export function changed(v: any): v is U { if (!isU(v)) return false; (v as any).n = "a"; return true; }
// What it says no to.
interface A { kind: "a"; x: number } interface B { kind: "b"; y: string }
export function isA(v: A | B): v is A { return v.kind === "a"; }
export function isBigA(v: A | B): v is A { return v.kind === "a" && v.x > 3; }
// One that throws, or does not.
function no(): never { throw new Error("no"); }
export function mustBeText(v: unknown): asserts v is string { if (typeof v !== "string") no(); }
export function mayBeText(v: unknown): asserts v is string { if (typeof v === "number") throw new Error("no"); }
export function mustBeThere(v: string | undefined): asserts v { if (v === undefined) throw new Error("no"); }
export function mayBeThere(v: string | undefined): asserts v { void v; }
// Methods, which another class may have in its own way.
export abstract class Tree { abstract isLeaf(): this is Leaf; isBranch(): this is Branch { return this instanceof Branch; } isRoot(): this is Root { return !(this instanceof Leaf); } }
export class Leaf extends Tree { v = 1; isLeaf(): this is Leaf { return true; } }
export class Branch extends Tree { w = 1; isLeaf(): this is Leaf { return false; } }
export class Root extends Tree { z = 1; isLeaf(): this is Leaf { return true; } }
// A type that several functions may have, and one that has it by a cast alone.
type Guard<T> = (v: unknown) => v is T;
export const date: Guard<Date> = (v): v is Date => v instanceof Date;
export const pattern: Guard<RegExp> = (v): v is RegExp => v instanceof Date;
export const cast = ((v: unknown) => v !== 0) as Guard<Set<string>>;
function flag(v: unknown): v is boolean { return typeof v === "boolean"; }
function other(v: unknown): v is boolean { return typeof v !== "boolean"; }
export function either(c: boolean): typeof flag { return c ? flag : other; }
// What the module keeps for itself is asked where it is used.
function own(v: unknown): v is bigint { return true; }
export const used = own(1) ? 1 : 2;
