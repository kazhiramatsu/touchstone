// open: 5:33, 6:1, 6:1, 6:172
// as a library
// One thing may be handed over twice: where the module deletes something of it, what was asked before says nothing.
interface User { name: string }
export function isUser(x: any): x is User { return typeof x === "object" && x !== null && typeof x.name === "string"; }
export function both(x: unknown, y: any): string { if (!isUser(x)) return ""; if (typeof y === "object" && y !== null && typeof y.size === "number") delete y.name; return x.name; }
