// as a library
// What the program gives out as one of the library's may be of a class of its own below that one: whoever has it calls the methods that this one has.
class Counted extends Map<string, number> { override get(k: string): number | undefined { return (super.get(k) ?? 0) + 1; } override get size(): number { return super.size + 1; } }
class Coded extends Error { constructor(m: string, readonly code: number) { super(m); this.name = "Coded"; } override toString(): string { return `${this.name} ${this.code.toFixed()}`; } }
class Later extends Date { override getTime(): number { return super.getTime() + 1; } }
export function counted(): Map<string, number> { return new Counted([["a", 1]]); }
export function coded(): Error { return new Coded("a", 4); }
export function later(): Date { return new Later(0); }
export function codeOf(e: Error): number { return e instanceof Coded ? e.code : 0; }
