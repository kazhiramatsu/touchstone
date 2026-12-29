// open: 8:14, 8:22, 8:91, 9:14, 9:23, 9:187, 10:14, 10:26, 10:116, 10:174, 11:14, 11:23, 11:32, 11:109, 12:14, 12:22, 12:31, 12:105
// as a library
// A thing without the text that a guard looks for has it all the same where it is the program's own, where it is a copy that was given one, or
// inherits one, and what the text is compared with may be that very text.
type Add = { type: "add"; n: number };
const isAdd = (x: any): x is Add => x?.type === "add" && typeof x.n === "number";
const made = (type: string): any => ({ type, n: 1 });
export const plain = (): string => { const c = made("add"); if (c.type === "add") { const s: string = c.n; return s; } return ""; };
export const copied = (x: unknown): string => { if (typeof x !== "object" || x === null || isAdd(x)) return ""; const c: any = { ...x, type: "add", m: 1 }; if (c.type === "add") { const s: string = c.m; return s; } return ""; };
export const inherited = (x: any): string => { if (isAdd(x)) return ""; const c: any = Object.assign(Object.create(x), { type: "add", m: 1 }); if (c.type === "add") { const s: string = c.m; return s; } return ""; };
export const byText = (x: any, k: string): "add" => { if (isAdd(x)) return "add"; if (x.type === k) { const s: "add" = x.type; return s; } return "add"; };
export const byOne = (x: any, k: "add"): string => { if (isAdd(x)) return ""; if (x.type === k) { const s: string = x.n; return s; } return ""; };
export {};
