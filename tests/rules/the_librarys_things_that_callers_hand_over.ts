// in part: 6:69
// as a library
// What a caller hands over as an `Error`, a `Date` or a `RegExp` has what the library's declarations say of it, as one of an interface of the program's has.
// in part: 5:69
export const message = (e: Error): string => e.message + e.name + (e.stack ?? "");
export const pattern = (r: RegExp): string => r.source + r.flags + (r.exec("a")?.[0] ?? "") + String(r.test("b"));
export const day = (d: Date): string => d.toISOString() + d.getTime().toFixed() + d.toLocaleString();
export const either = (x: Date | string[] | Map<string, string>): string => JSON.stringify(x);
export const bytes = (b: ArrayBuffer): number => b.byteLength;
// (a map takes any key, and does nothing with it but to keep it and to ask whether it is the same)
export function same(m: Map<any, any>): number { let n = 0; for (const [k, v] of m) if (k === v) n++; return n; }
export function keys(m: Map<unknown, string>): string { let all = ""; for (const [k, v] of m) all += typeof k === "string" ? k : v; return all; }
