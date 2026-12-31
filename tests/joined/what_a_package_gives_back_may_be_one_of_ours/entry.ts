// open: 5:29, 8:1, 8:1
// as a library
// A package has got hold of what is made of a class below one of its own: it may be that which it gives back.
import { Shelf, last } from "shelf";
class Books extends Shelf { pages: number = "many" as any; }
class Plain extends Shelf { pages = 1; }
export const make = (): void => { new Books(1); };
export function pages(): number { const it = last(); return it instanceof Books ? it.pages : 0; }
export function fewer(): number { const it = last(); return it instanceof Plain ? it.pages : 0; }
make();
pages();
fewer();
// nobody calls: 6:1
