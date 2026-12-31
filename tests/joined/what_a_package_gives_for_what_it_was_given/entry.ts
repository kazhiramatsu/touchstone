// open: 6:3, 7:28, 9:14, 9:22, 9:36
// as a library
// An accessor of a package gives what it likes for what has been stored there, and what may be missing may be missing.
import { Shelf } from "shelf";
class Books extends Shelf {
  named(): string { this.about = "some"; return this.about === "some" ? "a" : 1 as any; }
  noted(): number { return this.note!.length; }
}
export const named = (): string => new Books(1).named();
export const noted = (): number => { const b = new Books(1); b.note = "a"; return b.noted(); };
named();
noted();
