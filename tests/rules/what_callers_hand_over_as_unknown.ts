// as a library
// What whoever calls the module hands over as `unknown` or `any` is told apart by what the module looks for in it, so a guard says of the whole object
// what it has asked of its parts.
interface User { name: string; age: number }
export function isUser(x: unknown): x is User { return typeof x === "object" && x !== null && "name" in x && typeof x.name === "string" && "age" in x && typeof x.age === "number"; }
export function nameOf(x: unknown): string { return isUser(x) ? x.name : ""; }
export function older(x: any): number { if (!isUser(x)) return 0; const { age } = x; return age + 1; }
export function mustBe(x: any): asserts x is User { if (typeof x !== "object" || x === null || typeof x.name !== "string" || typeof x.age !== "number") throw new TypeError("no"); }
export function firstOf(x: any): string { mustBe(x); return x.name.slice(0, 1); }
export function codeOf(e: unknown): string { return e instanceof Error && "code" in e && typeof e.code === "string" ? e.code : ""; }
export function size(x: unknown): number { if (x instanceof Map) return x.size; if (Array.isArray(x)) return x.length; return typeof x === "object" && x !== null && "size" in x && typeof x.size === "number" ? x.size : 0; }
class Kept { size = "a"; }
export const kept = (x: unknown): string => (x instanceof Kept ? x.size : "");
export const giveKept = (): object => new Kept();
export function inner(x: any): string { return typeof x?.spot?.name === "string" ? x.spot.name : ""; }
export function named(x: any): string { return typeof x === "function" && typeof x.spot === "string" ? x.spot : ""; }
export function parse(x: unknown): User | undefined { if (typeof x !== "object" || x === null) return undefined; const { name, age } = x as Record<string, unknown>; return typeof name === "string" && typeof age === "number" ? { name, age } : undefined; }
export function text(x: unknown): string { switch (typeof x) { case "string": return x; case "bigint": return String(x); case "function": return "f"; case "undefined": return "u"; case "symbol": return "s"; default: return isUser(x) ? x.name : ""; } }
export function dispatch(x: unknown, f: (u: User) => void): void { if (isUser(x)) f(x); }
export function tags(x: any): unknown[] { return Array.isArray(x?.tags) ? x.tags : []; }
export function words(x: any): string { return typeof x === "object" && x !== null && Array.isArray(x.tags) && typeof x.name === "string" ? x.tags.length.toFixed(0) + x.name : ""; }
export function hasName(x: unknown): x is { name: unknown } { return typeof x === "object" && x !== null && "name" in x; }
export function nameIn(x: unknown): unknown { if (!hasName(x)) return undefined; return typeof x.name === "string" ? x.name + "s" : x.name; }
export function put(x: unknown): void { if (x instanceof Map) x.set("a", 1); if (Array.isArray(x)) x.push(1); }
export class Counter { #n = 0; bump(): number { return ++this.#n; } }
export function count(x: unknown): number { return x instanceof Counter ? x.bump() : 0; }
export function said(x: any): string { return typeof x?.name === "string" ? x.toString() + x.name : ""; }
