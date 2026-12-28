// open: 7:14, 7:23, 7:77, 8:14, 8:21, 8:68, 9:14, 9:22, 9:73, 10:14, 10:23, 10:94, 11:14, 11:23, 11:83, 12:14, 12:21, 12:62, 13:14, 13:22, 13:78, 16:14, 16:23, 16:73, 17:14, 17:94
// as a library
// A function of a caller's, or a map, may have more than its type tells of, and what that is nobody says. (A promise and memory are what the
// library makes of the name: so it is promised.)
interface Told { (): void; b: number }
export const told = (o: Told): number => o.b, taken = (o: () => void): string => { o(); o.call(undefined); o.apply(undefined, []); const g = o.bind(undefined); g(); return o.name + o.length + o.toString(); };
export const isTold = (o: Told): string => { if (o.b !== undefined) { const s: string = 5 as any; return s; } return ""; };
export const cast = (o: () => void): string | undefined => { const s: string | undefined = (o as any).a; return s; };
export const asked = (o: () => void): string => { if ("a" in o) { const s: string = 5 as any; return s; } return ""; };
export const listed = (o: () => void): string => { for (const v of Object.values(o)) { const s: string = v as any; return s; } return ""; };
export const copied = (o: () => void): string => { const c: any = { ...o }; const s: string | undefined = c.a; return s ?? ""; };
export const both = (o: Told): string | undefined => { const s: string | undefined = (o as any).a; return s; };
export const inMap = (o: Map<string, string>): string | undefined => { const s: string | undefined = (o as any).a; return s; };
export const inPromise = (o: Promise<string>): string | undefined => { const s: string | undefined = (o as any).a; return s; };
export const inMemory = (o: ArrayBuffer): string | undefined => { const s: string | undefined = (o as any).a; return s; };
export const method = (o: { m(): void }): string | undefined => { const s: string | undefined = (o.m as any).a; return s; };
export const waited = async (o: Promise<() => void>): Promise<string | undefined> => { const s: string | undefined = (await o as any).a; return s; };
