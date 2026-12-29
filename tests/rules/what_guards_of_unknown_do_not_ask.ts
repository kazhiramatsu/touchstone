// open: 4:1, 4:1, 4:91, 5:1, 5:1, 5:113, 6:35, 7:1, 7:1, 7:65, 8:1, 8:1, 8:109, 9:1, 9:1, 9:92, 10:1, 10:1, 10:142, 10:184, 11:110, 11:177, 12:111, 13:81, 13:155, 13:216, 13:283
// as a library
// Nothing is known of what a guard has not asked, nor where one of two answers will do, nor of what stands under a name because it is there.
export function other(x: any): string { if (typeof x?.name !== "string") return ""; const s: string = x.age; return s; }
export function either(x: any): string { if (typeof x?.name === "string" || typeof x?.age === "string") { const s: string = x.name; return s; } return ""; }
export function lied(x: unknown): x is { name: string; age: number } { return typeof x === "object" && x !== null && "name" in x && typeof x.name === "string"; }
export function believes(x: unknown): number { return lied(x) ? x.age : 0; }
export function there(x: unknown): string { if (typeof x === "object" && x !== null && "name" in x) { const s: string = x.name as any; return s; } return ""; }
export function lists(x: any): number { if (typeof x?.length !== "number") return 0; const n: number = x[0]; return n; }
export function within(x: any): number { if (typeof x?.items !== "object" || x.items === null) return 0; if (Array.isArray(x.items)) { const n: number = x.items[0]; return n; } const s: number = x.items.length; return s; }
export function kinds(x: any): void { if (typeof x?.name === "string") return; if (x instanceof Map) { const s: string = x.size as any; void s; } if (Array.isArray(x)) { const s: string = x.length as any; void s; } }
export function absent(x: unknown): void { if (typeof x === "object" && x !== null && !("name" in x)) { const s: string = 1 as any; void s; } }
export function others(x: any): void { if (typeof x?.name === "string") { const s: number = x.name as any; void s; } if (typeof x === "function") { const s: string = 1 as any; void s; } if (x === undefined) { const s: string = 2 as any; void s; } if (typeof x === "symbol") { const s: string = 3 as any; void s; } }
