// open: 6:14, 7:22, 8:1, 8:1, 8:36
// as a library
// Two types without a name that say the same, and stand in themselves: what callers get by the one they may hand over by the other, and lose what is put into it.
export class A { a = 1; }
type One = { readonly x: A; next?: One }; type Other = { readonly x: A; next?: Other };
export const mine: One = { x: new A() };
export function take(o: Other): void { (o as any).x = 5; }
export function read(): A { return mine.x; }
// (one of another type stays what it is)
type Third = { readonly y: A; next?: Third };
export const its: Third = { y: new A() };
export function same(): A { return its.y; }
take({ x: new A() }); read(); same();
