// open: 5:1, 5:1, 6:1, 6:1, 6:84, 10:104, 11:14, 11:101, 11:156, 12:1, 12:1, 12:1, 12:1, 12:27, 12:148
// as a library
// What says of its `this` what it is may be called on whatever is that, and where it says `any`, on anything. A method of which
// nothing is said is called on what it is a method of.
export function anything(this: any): number { return this.a; }
export function told(this: any): number { if (typeof this?.a === "string") { const b: number = this.b; return b; } return 1; }
export function asked(this: any): number { return typeof this === "number" ? this : 1; }
export function same(this: { a: number }): number { return this.a; }
export function none(this: void): number { return 1; }
export const listening = (o: { on(f: (this: any) => void): void }): void => { o.on(function () { const a: number = this?.a; void a; }); };
export const one = { a: 1, taken(this: { a: number | string }): number | string { return this.a; }, wrongly(this: { a: number | string }): number { return this.a as number; }, its(): number { return this.a; } };
export class Two { a = 1; taken(this: any): number { return this?.a; } its(): number { return this.a; } its2(this: Two): number { return this.a; } static made(this: any): number { return this?.a; } }
