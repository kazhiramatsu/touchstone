// as a library
// What a guard has found before a loop or a `try` is so behind it, and where it comes back in there.
interface Tagged { title: string; tags: unknown[]; last: string }
function isTagged(x: any): x is Tagged {
  if (typeof x !== "object" || x === null || typeof x.title !== "string" || !Array.isArray(x.tags)) return false;
  for (const t of x.tags) if (typeof t !== "string") return false;
  return typeof x.last === "string";
}
export const tagged = (x: unknown): string => (isTagged(x) ? x.title + x.tags.length + x.last : "");
type Titled = { title: string };
function isJson(x: any): x is Titled { if (typeof x?.title !== "string") return false; try { JSON.parse(x.title); } catch { return false; } return true; }
export const json = (x: unknown): string => (isJson(x) ? x.title : "");
function assertTitled(x: any, n: number): asserts x is Titled { if (typeof x?.title !== "string") throw new Error("no"); while (n === 1) { if (x.title) return; n = 2; } }
export const asserted = (x: unknown, n: number): string => { assertTitled(x, n); return x.title; };
function isOther(x: any): boolean { if (typeof x?.title === "string") { for (const n of [1, 2]) { if (x.title.length === n) return false; } return false; } return true; }
export const other = (x: unknown): string => (!isOther(x) ? (x as Titled).title : "");
function isOne(x: any, n: number): x is Titled { switch (n) { case 1: if (typeof x?.title !== "string") return false; break; default: return false; } return true; }
export const one = (x: unknown, n: number): string => (isOne(x, n) ? x.title : "");
