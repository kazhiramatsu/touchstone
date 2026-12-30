// open: 6:14, 6:21, 6:53, 6:61
// as a library
// Callers store into an `accessor` of a class whose instances they get hold of, and into a static one of the class.
const lost = (x: any): any => x;
export class Box { accessor a: string | number = 1; static accessor b: string | number = 1; readonly c = 1; accessor d = 1; }
export const read = (b: Box): number => b.a as any, fixed = (): number => Box.b as any, fine = (b: Box): number => b.d;
class Own { accessor a: string | number = 1; static accessor b: string | number = 1; }
const own = new Own(); export const mine = (): number => own.a as any, mineToo = (): number => Own.b as any;
// Node's own translation does otherwise: it does not know the word.
// nobody calls: 4:7
