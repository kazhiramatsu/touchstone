// as a library
// What comes from callers as `unknown` in any other way than as an argument is told apart by what is looked for in it too.
interface User { name: string }
const isUser = (x: unknown): x is User => typeof x === "object" && x !== null && "name" in x && typeof x.name === "string";
export function names(xs: unknown[]): string[] { const out: string[] = []; for (const x of xs) if (isUser(x)) out.push(x.name); return out; }
export const ofUsers = (xs: readonly unknown[]): string[] => xs.filter(isUser).map((u) => u.name);
export const first = (xs: unknown[]): string => { const x = xs[0]; return isUser(x) ? x.name : ""; };
export const taken = ([, x]: unknown[]): string => (isUser(x) ? x.name : "");
export const found = (xs: unknown[]): string => xs.find(isUser)?.name ?? "";
export const waited = async (load: () => Promise<unknown>): Promise<string> => { const x = await load(); return isUser(x) ? x.name : ""; };
export const later = (load: () => Promise<unknown>): Promise<string> => load().then((x) => (isUser(x) ? x.name : ""));
export const under = (o: { data: unknown }): string => { const x = o.data; return isUser(x) ? x.name : ""; };
export const read = (o: { data: unknown }): string => (isUser(o.data) ? o.data.name : "");
export const apart = ({ data }: { data: unknown }): string => (isUser(data) ? data.name : "");
export const kept = (m: Map<string, unknown>, k: string): string => { const x = m.get(k); return isUser(x) ? x.name : ""; };
export const each = (m: Map<string, unknown>): string[] => { const out: string[] = []; for (const [k, x] of m) if (isUser(x)) out.push(k, x.name); return out; };
export const named = (r: Record<string, unknown>): number => { const u = r["user"]; return typeof u === "object" && u !== null && "age" in u && typeof u.age === "number" ? u.age : 0; };
export const code = (f: () => void): string => { try { f(); return ""; } catch (e) { return typeof e === "object" && e !== null && "code" in e && typeof e.code === "string" ? e.code : ""; } };
export const told = (f: () => void): string => { try { f(); return ""; } catch (e) { return e instanceof Error ? e.message : ""; } };
export const heard = (on: (f: (x: unknown) => void) => void, out: string[]): void => { on((x) => { if (isUser(x)) out.push(x.name); }); };
export const given = (make: () => any): string => { const x = make(); return typeof x?.name === "string" ? x.name : ""; };
// What looks into its own parts does so without an end.
export const depth = (x: unknown): number => (typeof x === "object" && x !== null && "next" in x ? 1 + depth(x.next) : 0);
export const last = (xs: any[]): string => { let x = xs[0]; while (typeof x?.next === "object") x = x.next; return typeof x?.name === "string" ? x.name : ""; };
// What the module itself has made is among it still.
export class Box { n = 1; }
export const box = (): Box => new Box();
export const count = (xs: unknown[]): number => { let n = 0; for (const x of xs) if (x instanceof Box) n += x.n; return n; };
