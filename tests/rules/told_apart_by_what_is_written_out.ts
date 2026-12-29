// as a library
// `x.type === "add"` tells what callers hand over as `unknown` apart as well: something that has another text there is none of those.
type Message = { type: "add"; n: number } | { type: "del"; id: string } | { type: "end" };
const isMessage = (x: any): x is Message => (x?.type === "add" && typeof x.n === "number") || (x?.type === "del" && typeof x.id === "string") || x?.type === "end";
export function handle(x: unknown): number { if (!isMessage(x)) return 0; switch (x.type) { case "add": return x.n; case "del": return x.id.length; case "end": return 1; } }
export const listen = (on: (f: (e: { data: unknown }) => void) => void, out: Message[]): void => { on((e) => { if (isMessage(e.data)) out.push(e.data); }); };
type Shape = { kind: 1; r: number } | { kind: 2; w: number; h: number } | { kind: 3; text: string };
function isShape(x: unknown): x is Shape {
  if (typeof x !== "object" || x === null || !("kind" in x)) return false;
  const y = x as Record<string, unknown>;
  switch (y["kind"]) { case 1: return typeof y["r"] === "number"; case 2: return typeof y["w"] === "number" && typeof y["h"] === "number"; case 3: return typeof y["text"] === "string"; default: return false; }
}
export const area = (x: unknown): number => { if (!isShape(x)) return 0; return x.kind === 1 ? x.r : x.kind === 2 ? x.w * x.h : x.text.length; };
type Result = { ok: true; value: number } | { ok: false; error: string };
function isResult(x: any): x is Result { if (typeof x !== "object" || x === null) return false; if (x.ok === true) return typeof x.value === "number"; if (x.ok !== false) return false; return typeof x.error === "string"; }
export async function load(get: () => Promise<unknown>): Promise<number> { const x = await get(); if (!isResult(x)) throw new Error("no result"); if (x.ok) return x.value; throw new Error(x.error); }
// (what the text decides is asked for nothing else where it is another, and more than one text may do)
const isSpan = (x: any): x is { unit: "px" | "em"; n: number } | { unit: "auto" } => (x?.unit === "px" || x?.unit === "em") ? typeof x.n === "number" : x?.unit === "auto";
export const width = (xs: unknown[]): number => { let n = 0; for (const x of xs) if (isSpan(x)) n += x.unit === "auto" ? 1 : x.n; return n; };
export const total = (xs: unknown[]): number => xs.filter(isSpan).map((x) => (x.unit === "auto" ? 0 : x.n)).reduce((a, b) => a + b, 0);
