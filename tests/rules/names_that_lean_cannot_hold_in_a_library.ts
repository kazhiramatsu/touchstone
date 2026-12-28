// open: 6:1, 6:1, 6:55
// as a library
// What whoever calls the module hands over may have any name, that of half a character too.
export function read(o: { "\ud800": number; "\udc00"?: string }): number { return o["\ud800"]; }
export function other(o: { "\udc00"?: string }): string { return o["\udc00"] ?? "none"; }
export function any(o: { a: number }): number { const n: number = (o as any)["\ud801"]; return n; }
