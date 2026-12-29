// as a library
// (arrays, functions and what is of another class of the library's are none)
export class Kept {
  constructor(private readonly xs: string[], private readonly f: () => void, private readonly d: Date) { }
  map(): string { const x: unknown = this.xs; return x instanceof Map ? x as any : "a"; }
  call(): string { const x: unknown = this.f; return x instanceof Map ? x as any : "a"; }
  day(): string { const x: unknown = this.d; return x instanceof Map ? x as any : "a"; }
}
