// open: 4:1, 4:1, 4:1, 6:3, 7:3, 8:3
// as a library
// What a caller has handed over by another type may be one of the library's all the same, and what it hands over as an error may only look like one.
export class Kept {
  constructor(private readonly at: { size: number }, private readonly e: Error, private readonly t: TypeError) { }
  map(): string { const x: unknown = this.at; return x instanceof Map ? x as any : "a"; }
  below(): string { const x: unknown = this.e; return x instanceof TypeError ? x as any : "a"; }
  above(): string { const x: unknown = this.t; return x instanceof Error ? x as any : "a"; }
}
