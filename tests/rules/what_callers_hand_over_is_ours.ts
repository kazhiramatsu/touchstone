// open: 6:1, 6:1, 6:104
// as a library
// What the module has given out may be handed over: that is changed as the module changes it.
class Kept { name: string | number = "a"; }
export const kept = new Kept();
export function own(x: any): string { if (typeof x?.name !== "string") return ""; kept.name = 5; const s: string = x.name; return s; }
