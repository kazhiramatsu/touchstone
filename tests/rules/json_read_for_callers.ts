// as a library
// What a module gives to whoever calls it, out of a text that comes from them.
interface User { id: number; name: string }
function isUser(x: unknown): x is User { return typeof x === "object" && x !== null && "id" in x && typeof x.id === "number" && "name" in x && typeof x.name === "string"; }
export function read(s: string): User { const v: unknown = JSON.parse(s); if (!isUser(v)) throw new TypeError("no user"); return v; }
export function readAny(s: string): { a: number; b?: string | undefined } { const v = JSON.parse(s); if (typeof v !== "object" || v === null || typeof v.a !== "number") throw new TypeError("no"); return { a: v.a, b: typeof v.b === "string" ? v.b : undefined }; }
export async function ask(url: string): Promise<User | undefined> { const v: unknown = await (await fetch(url)).json(); return isUser(v) ? v : undefined; }
