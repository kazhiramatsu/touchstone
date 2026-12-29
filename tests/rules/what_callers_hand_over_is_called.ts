// open: 4:1, 4:1, 4:122
// as a library
// What is called may change what stands on it, so what was asked before says nothing.
export function calls(x: any): string { if (typeof x !== "function" || typeof x.spot !== "string") return ""; x(); const s: string = x.spot; return s; }
