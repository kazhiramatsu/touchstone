// open: 3:69, 3:153
// as a library
export abstract class S { abstract m(): number; run(): void { const s: string = this.m() as any; console.log(s); } protected p(x: string): void { const n: number = x as any; console.log(n); } }
