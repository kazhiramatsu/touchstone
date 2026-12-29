// open: 4:1, 4:1, 4:99
// as a library
// What it runs of its own may change it, so what was asked before says nothing.
export function runs(x: any): string { if (typeof x?.name !== "string") return ""; x.run(); const s: string = x.name; return s; }
