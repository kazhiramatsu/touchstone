// open: 7:28
// as a library
// A package calls a method that stands below its class with what it declares there, and TypeScript lets that ask for less.
import { Shelf } from "shelf";
class Books extends Shelf {
  seen = "a";
  protected override taken(text: "a" | "b", at: number): void { this.seen = text; }
}
export const read = (): number => new Books(1).put("c").run();
read();
