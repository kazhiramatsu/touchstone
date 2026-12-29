// open: 6:1, 6:1, 6:132
// as a library
// One thing may be handed over twice: the module puts something on it where it has found it to be one of its own class.
class Kept { name: string | number = ""; }
export const give = (): object => new Kept();
export function own(x: any, y: any): string { if (typeof y?.name !== "string") return ""; if (x instanceof Kept) x.name = 5; const s: string = y.name; return s; }
