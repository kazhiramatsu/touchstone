// as a library
// In each of these something else is looked for in what is read, and nowhere else.
export const loop = (xs: unknown[]): string => { for (const x of xs) if (typeof x === "object" && x !== null && "a" in x && typeof x.a === "string") return x.a; return ""; };
export const handed = (xs: unknown[]): string => xs.map((x) => (typeof x === "object" && x !== null && "b" in x && typeof x.b === "string" ? x.b : "")).join();
export const pattern = ([x]: unknown[]): string => (typeof x === "object" && x !== null && "c" in x && typeof x.c === "string" ? x.c : "");
const isD = (x: unknown): x is { d: string } => typeof x === "object" && x !== null && "d" in x && typeof x.d === "string";
export const index = (xs: unknown[], i: number): string => { const x = xs[i]; return isD(x) ? x.d : ""; };
export const property = (o: { p: any }): string => (typeof o.p?.e === "string" ? o.p.e : "");
export const taken = ({ q }: { q: any }): string => (typeof q?.f === "string" ? q.f : "");
export const bracketed = (o: Record<string, any>): string => (typeof o["r"]?.g === "string" ? o["r"].g : "");
export const called = (f: () => unknown): string => { let x: unknown; x = f(); return typeof x === "object" && x !== null && "h" in x && typeof x.h === "string" ? x.h : ""; };
export const waited = async (f: () => Promise<unknown>): Promise<string> => { let x: unknown; x = await f(); return typeof x === "object" && x !== null && "i" in x && typeof x.i === "string" ? x.i : ""; };
export const caught = (f: () => void): string => { try { f(); return ""; } catch (x) { return typeof x === "object" && x !== null && "j" in x && typeof x.j === "string" ? x.j : ""; } };
export const heard = (on: (f: (x: unknown) => void) => void): string => { let s = ""; on((x) => { if (typeof x === "object" && x !== null && "k" in x && typeof x.k === "string") s = x.k; }); return s; };
export const filtered = (xs: any[]): string[] => xs.filter((x) => typeof x?.o === "string").map((x) => x.o);
const isP = (x: unknown): x is { p: string } => typeof x === "object" && x !== null && "p" in x && typeof x.p === "string";
export const found = (xs: unknown[]): string => xs.find(isP)?.p ?? "";
// (under one name two functions look for two things)
export const one = (o: { t: unknown }): string => { const x = o.t; return typeof x === "object" && x !== null && "m" in x && typeof x.m === "string" ? x.m : ""; };
const isN = (x: unknown): x is { n: string } => typeof x === "object" && x !== null && "n" in x && typeof x.n === "string";
export const two = ({ t }: { t: unknown }): string => (isN(t) ? t.n : "");
export const inTurn = (o: { p: any }): string => { const { s } = o.p; return typeof s?.l === "string" ? s.l : ""; };
