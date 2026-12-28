// Of a value that is open for what it keeps, the report says what that is.
interface At { x: number; y: number }
interface P { name: string; at: At; tags: string[] }
interface N { next: N | null; last: N | null; v: number }
type Result = { ok: true; value: number } | { ok: false; error: string };
const deep: P = { name: "a", at: { x: 1, y: "2" as any }, tags: [] };
const many: P = { name: "b", at: { x: 1, y: 2 }, tags: ["a", 1 as any] };
const none: P = JSON.parse("{}");
const named: Record<string, At> = { "a b": { x: 1, y: null as any } };
const ring: N = { next: null, last: null, v: 1 };
ring.next = ring;
ring.last = { next: ring, last: null, v: undefined as any };
const short: [number, string] = [1] as any, long: [number] = [1, "a"] as any, rest: [number, ...string[]] = [1, 2 as any];
const less: Result = { ok: true, value: "x" as any }, turned: Result = { ok: true, value: 1 };
(turned as any).ok = false;
const got: { n: number } = { get n() { return "a" as any; } }, never: { n: number } = { get n() { return 1; } };
class Own { #s = 1; get s(): number { return this.#s; } set s(v: any) { this.#s = v; } }
const both: { [Symbol.iterator]: number } & { "a-b": string } = { [Symbol.iterator]: "x" as any, "a-b": "y" }, kind: At = new Own() as any, text: At = "a" as any;
const second: { b: number } & { a: string } = { b: 1, a: 5 as any };
console.log(second, deep, many, none, named, ring, short, long, rest, less, turned, got.n, never, both, kind, text);
export {};
