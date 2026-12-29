// open: 4:1, 4:1, 4:89, 5:1, 5:1, 5:94, 6:1, 6:1, 6:95, 7:1, 7:1, 7:74, 8:1, 8:1, 8:121, 9:1, 9:1, 9:87, 10:125, 10:136, 11:1, 11:1, 11:111, 12:99, 12:110
// as a library
// Whoever calls these may hand over a text or a number wherever the type only says what there has to be: `f("abc")` is right by TypeScript.
export function long(s: { length: number }): "object" { return typeof s === "string" ? (s as never) : "object"; }
export function named(s: { toString(): string }): "object" { return typeof s === "number" ? (s as never) : "object"; }
export function truth(s: { toString(): string }): "object" { return typeof s === "boolean" ? (s as never) : "object"; }
export function some(s: {}): "object" { return typeof s === "boolean" ? (s as never) : "object"; }
export function both(s: { length: number } & { charAt(i: number): string }): "object" { return typeof s === "string" ? (s as never) : "object"; }
export function each(s: Iterable<string>): "object" { return typeof s === "string" ? (s as never) : "object"; }
export function within(s: { of: { length: number } }[]): void { for (const { of } of s) if (typeof of === "string") { const n: never = of as never; void n; } }
export function given(s: () => { length: number }): "object" { const x = s(); return typeof x === "string" ? (x as never) : "object"; }
export function known<T extends { length: number }>(s: T): T { if (typeof s === "string") { const n: never = s as never; void n; } return s; }
export function told(s: symbol | { readonly description: string | undefined; a: 1 }): "object" { return typeof s === "string" ? (s as never) : "object"; }
export function none(s: { length: string }): "object" { return typeof s === "string" ? (s as never) : "object"; }
export function less(s: { length: number } & { a: 1 }): "object" { return typeof s === "string" ? (s as never) : "object"; }
