// open: 6:62, 6:69, 6:161, 7:50, 7:59, 7:129, 8:62, 8:70, 8:119, 8:157, 9:73, 9:80, 9:172, 10:61, 10:68, 10:160, 12:64, 12:73, 12:168
// as a library
// A type without a name that is written out where the module gives something and where it takes something is one type: the thing may come back.
type Any = string | number;
const r: Record<string, Any> = { a: "a" }, o: { x: Any } = { x: "a" }, l: { x: Any }[] = [{ x: "a" }], g: { x: Any; f(y: string): string } = { x: "a", f: (y) => y }, n: Record<string, Any> = { a: "a" };
export const names = (): { readonly [k: string]: Any } => r, name = (d: { readonly [k: string]: Any }): string => { (d as Record<string, Any>)["a"] = 1; return r["a"] as string; };
export const one = (): { readonly x: Any } => o, change = (d: { readonly x: Any }): string => { (d as { x: Any }).x = 1; return o.x as string; };
export const list = (): readonly { readonly x: Any }[] => l, first = (d: readonly { readonly x: Any }[]): string => { (d as { x: Any }[])[0]!.x = 1; return l[0]!.x as string; };
export const both = (): { readonly x: Any; f(y: string): string } => g, turn = (d: { readonly x: Any; f(y: string): string }): string => { (d as { x: Any }).x = 1; return g.x as string; };
export const told = (): Readonly<Record<string, Any>> => n, tell = (d: Readonly<Record<string, Any>>): string => { (d as Record<string, Any>)["a"] = 1; return n["a"] as string; };
const rows: { w: Any }[] = [{ w: "a" }];
export const row = (): readonly { readonly w: Any }[] => rows, before = (d: readonly { readonly w: Any }[]): string => { (d as { w: Any }[]).unshift({ w: 1 }); return rows[0]!.w as string; };
