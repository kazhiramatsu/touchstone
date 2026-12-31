// open: 3:30, 3:30, 3:84, 3:125, 3:186
// as a library
export class C { constructor(private f: number) {} static of(x: string): C { const n: number = x as any; return new C(n); } get g(): string { return this.f as any; } set h(v: string) { this.f = v as any; } }
