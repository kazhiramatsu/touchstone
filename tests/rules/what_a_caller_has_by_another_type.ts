// open: 4:79, 7:108, 7:115, 8:64, 8:76, 11:1, 11:1, 12:106
// as a library
// By what type they came by it does not matter where `instanceof` tells them what it is: they call its methods and store in it.
export abstract class Shape { size: number | string = 1; area(): void { const n: 1 | undefined = (this as any).more; void n; } }
class Square extends Shape { constructor() { super(); (this as any).more = 2; } }
export function shape(): unknown { return new Square(); }
export class Failed { private constructor(readonly why: string) { } times: 1 | 2 = 1; more(): void { const n: 1 = this.times as 1; void n; } static fail(): void { throw new Failed("a"); } }
class Hidden { size: number | string = 1; area(): void { const n: number = this.size as number; void n; } }
export function hidden(): unknown { return new Hidden(); }
// (what every program has they leave as it is, be it given to them as something else)
export function method(): { kind: string } { const m: any = new Map(); return m.get; }
export function each(xs: Iterable<unknown>): void { for (const e of xs) if (e instanceof Square) { const y: 1 = e as any; void y; } }
// nobody calls: 8:43
