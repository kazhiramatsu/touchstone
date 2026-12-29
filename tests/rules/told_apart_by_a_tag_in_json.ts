/// <reference types="node" />
// as a library
// What a text of JSON says is of the type that its tag tells, once the rest has been looked at.
type Msg = { type: "add"; n: number } | { type: "del"; id: string };
const isMsg = (m: any): m is Msg => { switch (m?.type) { case "add": return typeof m.n === "number"; case "del": return typeof m.id === "string"; default: return false; } };
export const read = (t: string): number => { const m: unknown = JSON.parse(t); if (!isMsg(m)) return 0; return m.type === "add" ? m.n : m.id.length; };
type Shape = { kind: "circle"; r: number } | { kind: "rect"; w: number; h: number };
const isShape = (s: unknown): s is Shape => {
  if (typeof s !== "object" || s === null) return false;
  const o = s as Record<string, unknown>;
  if (o.kind === "circle") return typeof o.r === "number";
  if (o.kind === "rect") return typeof o.w === "number" && typeof o.h === "number";
  return false;
};
export const area = (t: string): number => { const s: unknown = JSON.parse(t); if (!isShape(s)) throw new Error("no shape"); switch (s.kind) { case "circle": return s.r * s.r * 3; case "rect": return s.w * s.h; } };
type Event = { t: 1; a: string } | { t: 2; b: string };
const isEvent = (e: any): e is Event => (e?.t === 1 && typeof e.a === "string") || (e?.t === 2 && typeof e.b === "string");
export const texts = (t: string): string[] => { const xs: unknown = JSON.parse(t); return Array.isArray(xs) ? xs.filter(isEvent).map((e) => (e.t === 1 ? e.a : e.b)) : []; };
interface Settings { mode: "dev" | "prod"; port: number }
const isMode = (x: unknown): x is Settings["mode"] => x === "dev" || x === "prod";
const isSettings = (c: any): c is Settings => c !== null && typeof c === "object" && isMode(c.mode) && typeof c.port === "number";
const checked = (c: unknown): Settings => { if (isSettings(c)) return c; throw new Error("no settings"); };
export const settings = (t: string): Settings => checked(JSON.parse(t));
export const fetched = async (u: string): Promise<Settings | undefined> => { const r = await fetch(u); const c: unknown = await r.json(); return isSettings(c) ? c : undefined; };
export const taken = (t: string): Settings => { const { mode, port } = JSON.parse(t) ?? {}; if (mode !== "dev" && mode !== "prod") throw new Error("mode"); if (typeof port !== "number") throw new Error("port"); return { mode, port }; };
// (a name with a `#` is that of no private member)
export const hashed = (t: string): number => { const c = JSON.parse(t); if (typeof c !== "object" || c === null || (c["#a"] === "b" && typeof c.n !== "number")) return 0; if (c["#a"] === "b") { const n: number = c.n; return n; } return 1; };
