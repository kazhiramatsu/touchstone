// open: 6:14, 6:21, 6:133, 7:14, 7:167, 8:14, 8:24, 8:116, 8:117, 9:14, 9:22, 9:117, 9:118, 10:14, 10:22, 10:207, 11:14, 11:23, 11:56, 11:129, 14:14, 14:21, 14:68, 15:14, 15:23, 15:84
// as a library
// What comes from callers as `unknown` is what the module has made of it, and may be a thing that the module has made.
const isUser = (x: any): x is { name: string } => typeof x?.name === "string";
export const made = (): object => ({ name: 5 });
export const text = (xs: unknown[]): string => { for (const x of xs) if (typeof x === "object" && x !== null && "name" in x) return x.name as string; return ""; };
export const awaited = async (load: () => Promise<unknown>): Promise<string> => { const x = await load(); return typeof x === "object" && x !== null && "name" in x ? x.name as string : ""; };
export const another = (o: { data: unknown }): string => { if (!isUser(o.data)) return ""; o.data = made(); return (o.data as { name: string }).name; };
export const since = (o: { data: unknown }, f: () => void): string => { if (!isUser(o.data)) return ""; f(); return (o.data as { name: string }).name; };
export const maybe = (f: () => void): "a" => { try { f(); } catch (e) { if (e instanceof TypeError || e === undefined) return "a"; if (typeof e === "object" && e !== null && "code" in e) return "a"; return e as never; } return "a"; };
export const inside = (xs: unknown[]): number => { let n = 0; for (const x of xs) if (Array.isArray(x)) for (const y of x) n += y as number; return n; };
const own = { name: "own" };
export const get = (): object => own;
export const back = (o: { data: unknown }): 1 => (o.data === own ? 2 as 1 : 1);
export const string = (o: { data: unknown }): "a" => (typeof o.data === "string" ? o.data as "a" : "a");
