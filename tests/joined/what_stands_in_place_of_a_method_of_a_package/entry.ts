// open: 7:1, 7:1, 7:97, 10:14, 10:21, 10:34
// as a library
// What the module puts in place of a method or of something static that a class has from a package is what is called there.
import { Shelf } from "shelf";
class Books extends Shelf { }
class Plain extends Shelf { }
export function mapped(): string[] { const b = new Books(1); (b as any).map = () => "a"; return b.map((t) => t); }
export function mappedThere(): string[] { return new Plain(1).map((t) => t); }
(Books as any).of = () => 1;
export const made = (): Books => Books.of(2);
export const madeThere = (): Plain => Plain.of(2);
mapped();
mappedThere();
made();
madeThere();
