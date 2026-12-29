// open: 5:1, 5:1, 5:74, 5:74, 5:91, 5:91, 6:1, 6:1, 6:69, 6:98, 6:98, 7:1, 7:1
// as a library
// What was found of the parts of a caller's thing is no longer so once the module has put something else there.
const has = (x: any): x is { by: { n: number } } => typeof x?.by?.n === "number";
export function put(x: unknown, y: any): number { if (!has(x)) return 0; x.by = y; return x.by.n; }
export function below(x: unknown): number { if (!has(x)) return 0; (x.by as any).n = "a"; return x.by.n; }
export function whole(x: any, y: any): { by: { n: number } } { if (!has(x)) throw new Error("bad"); (x as any).by = y; return x; }
