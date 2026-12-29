// What a type says is never there is not found by its name, but for what every object has.
export function f(x: { a: string; toString?: never }): void { if ("toString" in x) { const y: number = x as any; void y; } }
export function g(x: { a: string; other?: never }): void { if ("other" in x) { const y: number = x as any; void y; } }
