// open: 6:3, 7:19, 8:54, 11:28, 12:14, 12:23
// as a library
// What a package's class leaves to those below is not there before one of these has set it.
import { Titled } from "shelf";
abstract class Named extends Titled {
  readonly length: number;
  constructor() { super(); this.length = this.size(); }
  size(): number { return this.title === undefined ? 1 as any as string as any : this.title.length; }
  early(): string { return this.title; }
}
class Book extends Named { title = "a book"; }
export const length = (): number => new Book().length;
export const about = (): string => new Book().about();
length();
about();
// nobody calls: 9:3
