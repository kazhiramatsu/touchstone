// open: 4:1, 4:1, 6:116, 7:41, 8:27, 9:38, 10:38, 11:39, 12:38, 13:38, 14:33, 15:34, 16:56, 19:1, 19:1, 21:30, 22:36, 23:46, 24:49, 25:48, 26:46, 27:46, 28:47, 29:35, 30:41, 31:9
// as a library
// What is handed over as `unknown` may be anything there is.
export function anything(x: unknown): string {
  if (typeof x === "object" && x !== null && "name" in x && typeof x.name === "string") return x.name;
  if (typeof x === "function" && typeof (x as any).name === "string" && typeof (x as any).at === "string") { const s: string = 1 as any; return s; }
  if (typeof x === "undefined") { const s: string = 2 as any; return s; }
  if (x === null) { const s: string = 3 as any; return s; }
  if (typeof x === "string") { const s: string = 4 as any; return s; }
  if (typeof x === "number") { const s: string = 5 as any; return s; }
  if (typeof x === "boolean") { const s: string = 6 as any; return s; }
  if (typeof x === "bigint") { const s: string = 7 as any; return s; }
  if (typeof x === "symbol") { const s: string = 8 as any; return s; }
  if (Array.isArray(x)) { const s: string = 9 as any; return s; }
  if (x instanceof Date) { const s: string = 10 as any; return s; }
  if (typeof x === "object" && !("name" in x)) { const s: string = 11 as any; return s; }
  return "";
}
export function parts(x: any): string {
  if (typeof x?.at !== "object" || typeof x.at?.name === "string") return "";
  if (x.at === null) { const s: string = 1 as any; return s; }
  if (Array.isArray(x.at)) { const s: string = 2 as any; return s; }
  if (typeof x.at.name === "number") { const s: string = 3 as any; return s; }
  if (typeof x.at.name === "undefined") { const s: string = 4 as any; return s; }
  if (typeof x.at.name === "function") { const s: string = 5 as any; return s; }
  if (typeof x.at.name === "symbol") { const s: string = 6 as any; return s; }
  if (typeof x.at.name === "bigint") { const s: string = 7 as any; return s; }
  if (typeof x.at.name === "boolean") { const s: string = 8 as any; return s; }
  if (x.at.name === null) { const s: string = 9 as any; return s; }
  if (Array.isArray(x.at.name)) { const s: string = 10 as any; return s; }
  const s: string = 11 as any;
  return s;
}
