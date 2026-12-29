// as a library
// A guard that asks for many parts, some of which may be missing: each of them says one thing of what it is a part of, and does not make two ways of all that follows.
interface Config { host: string; port?: number | undefined; tls?: { key: string; cert: string; ca?: string | undefined } | undefined; log: { level: "debug" | "info" | "error"; to?: { file: string } | undefined } }
function isConfig(c: any): c is Config {
  if (typeof c !== "object" || c === null) return false;
  if (typeof c.host !== "string") return false;
  if (c.port !== undefined && typeof c.port !== "number") return false;
  if (c.tls !== undefined) {
    if (typeof c.tls !== "object" || c.tls === null) return false;
    if (typeof c.tls.key !== "string" || typeof c.tls.cert !== "string") return false;
    if (c.tls.ca !== undefined && typeof c.tls.ca !== "string") return false;
  }
  if (typeof c.log !== "object" || c.log === null) return false;
  if (c.log.level !== "debug" && c.log.level !== "info" && c.log.level !== "error") return false;
  if (c.log.to !== undefined && typeof c.log.to?.file !== "string") return false;
  return true;
}
export function told(c: unknown): string { if (!isConfig(c)) return ""; return c.host + (c.port ?? 80) + (c.tls ? c.tls.key + (c.tls.ca ?? "") : "") + c.log.level + (c.log.to ? c.log.to.file : ""); }
export function config(c: unknown): Config { if (!isConfig(c)) throw new Error("no"); return c; }
const isPart = (c: any): c is { a?: { n: number } | undefined; b: { s: string } } => typeof c === "object" && c !== null && (c.a === undefined ? typeof c.b?.s === "string" : typeof c.a?.n === "number" && typeof c.b?.s === "string");
export const chosen = (c: unknown): number => (isPart(c) ? (c.a?.n ?? 0) + c.b.s.length : 0);
