// as a library
// (arrays, functions and what is of another class of the library's are none, nor is an instance of a class that is written elsewhere and has none of what a map has)
declare class Shape { area: number }
export class Kept {
  constructor(private readonly xs: string[], private readonly f: () => void, private readonly d: Date, private readonly s: Shape) { }
  map(): string { const x: unknown = this.xs; return x instanceof Map ? x as any : "a"; }
  call(): string { const x: unknown = this.f; return x instanceof Map ? x as any : "a"; }
  day(): string { const x: unknown = this.d; return x instanceof Map ? x as any : "a"; }
  shape(): string { const x: unknown = this.s; return x instanceof Map ? x as any : "a"; }
}
