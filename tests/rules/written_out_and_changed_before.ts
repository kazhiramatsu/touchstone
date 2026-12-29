// open: 5:14, 5:20, 5:113, 6:14, 6:22, 6:58
// as a library
// Nobody is told apart by a text that the module itself puts there.
const isAdd = (x: any): x is { type: "add"; n: number } => x?.type === "add" && typeof x.n === "number";
export const put = (x: any): string => { if (isAdd(x)) return ""; x.type = "add"; if (x.type === "add") { const s: string = 5 as any; return s; } return ""; };
export const asked = (x: unknown): number => (isAdd(x) ? x.n : 0);
