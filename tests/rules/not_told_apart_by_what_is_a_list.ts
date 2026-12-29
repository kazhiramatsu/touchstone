// open: 4:14, 4:22, 4:127, 5:14, 5:21, 5:90, 6:14, 6:23, 6:92, 7:14, 7:22, 7:128, 9:14, 9:20
// as a library
// An array may have other names than its own, and what is no array may be anything else.
export const other = (x: any): number => { if (typeof x !== "object" || x === null || Array.isArray(x.roles)) return 0; const n: number = x.roles; return n; };
export const more = (x: any): string => { if (!Array.isArray(x?.roles)) return ""; const s: string = x.roles.note; return s; };
export const inside = (x: any): string => { if (!Array.isArray(x?.roles)) return ""; const s: string = x.roles[0]; return s; };
export const calls = (x: any): string => { if (typeof x?.run === "function" || x === undefined || x === null) return ""; const s: string = x.run; return s; };
const isList = (x: any): boolean => !Array.isArray(x);
export const not = (x: any): unknown[] => { if (isList(x)) return x; return []; };
