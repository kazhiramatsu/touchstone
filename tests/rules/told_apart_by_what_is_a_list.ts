// as a library
// What stands under a name of what callers hand over as `unknown` is told apart by whether it is an array or a function as well, also where a function of
// the module's own does nothing but ask that. (`readonly`: whoever gets one of the lists that the module makes back as `unknown[]` may put anything into it.)
interface Row { id: number; tags: string[] }
export function named(x: any): { readonly roles: readonly unknown[] } | undefined { if (typeof x === "object" && x && Array.isArray(x.roles)) return x; return undefined; }
export function called(x: any): { run: () => unknown } | undefined { if (typeof x === "object" && x && typeof x.run === "function") return x; return undefined; }
const isList = (x: unknown): x is unknown[] => Array.isArray(x);
export function whole(x: unknown): readonly unknown[] | undefined { if (isList(x)) return x; return undefined; }
function hasList(x: any): x is { roles: unknown[] } { return typeof x === "object" && x !== null && isList(x.roles); }
export function guarded(x: unknown): number { return hasList(x) ? x.roles.length : 0; }
// (a list that has a name of its own, of which its type tells nothing)
const isNamed = (x: any): x is { name: string } => typeof x === "object" && x !== null && typeof x.name === "string";
export function name(xs: string[][]): string { const x: unknown = xs[0]; return isNamed(x) ? x.name : ""; }
// (a list of texts that callers have put into a row may come back as a row)
export function rows(all: unknown[]): Row[] {
  const out: Row[] = [];
  for (const row of all) {
    if (typeof row !== "object" || row === null || !("id" in row) || typeof row.id !== "number") continue;
    const tags = "tags" in row && Array.isArray(row.tags) ? row.tags.filter((t): t is string => typeof t === "string") : [];
    out.push({ id: row.id, tags });
  }
  return out;
}
