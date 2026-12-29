// open: 4:14, 4:21, 4:82, 6:14, 6:19, 6:106, 11:14, 11:21, 11:119, 13:14, 13:22, 13:121
// as a library
// Of what has a text all else is unknown that nobody has asked for.
export const half = (x: any): number => { if (x?.type !== "add") return 0; const n: number = x.n; return n; };
// (what is no `true` may be `false`)
export const no = (x: any): number => { if (typeof x?.ok !== "boolean" || x.ok === true) return 0; const n: number = x.n; return n; };
// (what was told apart for something else has other things as well, and so has what callers hand over by a type of its own)
const isAdd = (x: any): x is { type: "add"; n: number } => x?.type === "add" && typeof x.n === "number";
const kept: unknown[] = [];
export const keep = (x: unknown): void => { if (isAdd(x)) kept.push(x); };
export const unit = (i: number): number => { const x: any = kept[i]; if (typeof x?.unit !== "string") return 0; const n: number = x.unit; return n; };
// (the report says of what has another text no more than that it is something from outside)
export const other = (x: any): number => { if (typeof x !== "object" || x === null || x.type === "add") return 0; const n: number = x; return n; };
