// open: 4:1, 4:1, 4:111
// as a library
// One thing may be handed over twice: where the module puts something on it, what was asked before says nothing.
export function twice(x: any, y: any): string { if (typeof y?.name !== "string") return ""; x.name = 5; const s: string = y.name; return s; }
