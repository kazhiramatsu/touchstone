// A proxy that is thrown is caught, and is what it was. One that nobody catches has no rule: what tells of it reads it.
const used = (...xs: any[]): number => xs.length;
const p: any = new Proxy({ message: "m" } as any, { get(t: any, k: any): any { used(k); return t[k] ?? 0; } });
try { throw p; } catch (e: any) { used(e === p, e.message, e.stack); }
const no: any = new Proxy({} as any, { get(_t: any, k: any): any { throw new Error(String(k)); } });
try { used(no.a); } catch (e: any) { used(e.message); }
