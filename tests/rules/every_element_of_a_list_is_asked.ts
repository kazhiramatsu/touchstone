// as a library
// Of a list that a caller hands over `every` says what each of its elements is, by a function that is written there or has a name, for the
// list itself and for one that stands under a name; and an object with such a list is one of those of which a guard says that they are.
type User = { name: string; tags: string[] };
const isText = (x: unknown): x is string => typeof x === "string";
const isUser = (x: unknown): x is User => typeof x === "object" && x !== null && "name" in x && isText(x.name) && "tags" in x && Array.isArray(x.tags) && x.tags.every(isText);
export function sum(xs: unknown[]): number { if (!xs.every((x) => typeof x === "number")) return 0; let s = 0; for (const x of xs) s += x; return s; }
export function length(x: unknown): number { if (!Array.isArray(x) || !x.every(isText)) return 0; const all: string[] = x; let n = 0; for (const s of all) n += s.length; return n; }
export function longest(xs: (string | null)[]): number { if (!xs.every((x) => x !== null)) return 0; let n = 0; for (const x of xs) n = Math.max(n, x.length); return n; }
export function tags(x: unknown): number { if (!isUser(x)) return 0; let n = 0; for (const t of x.tags) n += t.length; return n; }
export function users(x: unknown): string { if (!Array.isArray(x) || !x.every(isUser)) return ""; const all: User[] = x; let s = ""; for (const u of all) s += u.name; return s; }
export function rows(x: unknown): number { if (!Array.isArray(x) || !x.every((r) => Array.isArray(r) && r.every((n) => typeof n === "number"))) return 0; const all: number[][] = x; let s = 0; for (const r of all) for (const n of r) s += n; return s; }
export function kinds(xs: unknown[]): number { if (!xs.every((x): x is "a" | "b" => x === "a" || x === "b")) return 0; const all: ("a" | "b")[] = xs; let n = 0; for (const k of all) n += { a: 1, b: 2 }[k]; return n; }
const hasList = (x: unknown): x is { of: unknown[] } => typeof x === "object" && x !== null && "of" in x && Array.isArray(x.of);
export function lists(x: unknown): number { if (!hasList(x)) return 0; const all: { of: unknown[] } = x; return x.of.every((y) => typeof y === "boolean") ? all.of.length : 0; }
// (nothing reads the `x` again that `isRole` has compared)
type Role = "admin" | "user";
const isRole = (x: unknown): x is Role => x === "admin" || x === "user", rank: Record<Role, number> = { admin: 1, user: 2 };
export function ranks(xs: string[]): number { if (!xs.every(isRole)) return 0; const all: Role[] = xs; let n = 0; for (const r of all) n += rank[r]; return n; }
export function known(xs: string[]): number { let n = 0; for (const r of xs.filter(isRole)) { const role: Role = r; n += rank[role]; } return n; }
