// as a library
// What a guard finds of the parts of an unknown thing that callers hand over it finds of the thing: also of the parts of its parts, by several tests of one
// of them, where each stands in a function of its own, and where a part may be missing. And what is found stays with it when all of it is given back.
interface User { id: number; name: string; tags: unknown[]; address: { street: string; city: string } }
const isUser = (x: any): x is User => typeof x === "object" && x !== null && typeof x.id === "number" && typeof x.name === "string" && Array.isArray(x.tags)
  && typeof x.address === "object" && x.address !== null && typeof x.address.street === "string" && typeof x.address.city === "string";
export function city(x: unknown): string { return isUser(x) ? x.address.city + x.name + x.id : ""; }
export function user(x: unknown): User | undefined { return isUser(x) ? x : undefined; }
export function isDeep(x: any): x is { a: { b: { c: number; d: string } } } { return typeof x?.a?.b?.c === "number" && typeof x.a.b.d === "string"; }
export const deep = (x: unknown): number => (isDeep(x) ? x.a.b.c + x.a.b.d.length : 0);
export function named(v: any): { user: { name: string } } { if (!v || typeof v.user !== "object" || !v.user) throw new Error("bad"); if (typeof v.user.name !== "string") throw new Error("bad"); return v; }
const isText = (x: unknown): x is string => typeof x === "string", isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null;
export function texts(v: any): { a: string; b: { c: string } } { if (isText(v?.a) && isText(v.b?.c)) return v; throw new Error("bad"); }
export function objects(v: unknown): { b: { c: string } } | undefined { return isObject(v) && isObject(v.b) && typeof v.b.c === "string" ? v as { b: { c: string } } : undefined; }
interface Note { status: "open" | "paid" | "sent"; note?: { text: string; by: { name: string } } }
const isNote = (x: unknown): x is Note => isObject(x) && (x.status === "open" || x.status === "paid" || x.status === "sent")
  && (!("note" in x) || (isObject(x.note) && typeof x.note.text === "string" && isObject(x.note.by) && typeof x.note.by.name === "string"));
export function writer(x: unknown): string { return isNote(x) ? x.note ? x.note.by.name : x.status : ""; }
export function assertKind(v: any): asserts v is { a: { n: number }; k: "x" | "y" } { if (typeof v?.a?.n !== "number" || (v.k !== "x" && v.k !== "y")) throw new Error("bad"); }
export function kind(v: unknown): number { assertKind(v); return v.k === "x" ? v.a.n : 0; }
type Shape = { kind: "circle"; at: { x: number } } | { kind: "line"; to: { y: number } };
const isShape = (x: any): x is Shape => (x?.kind === "circle" && typeof x.at?.x === "number") || (x?.kind === "line" && typeof x.to?.y === "number");
export function at(x: unknown): number { if (!isShape(x)) return 0; return x.kind === "circle" ? x.at.x : x.to.y; }
export function linked(x: any): number { return typeof x?.next?.n === "number" && x.next.m === "a" ? x.next.n : 0; }
