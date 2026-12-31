// open: 5:21, 6:28, 6:34, 7:27, 9:21, 9:21, 11:58, 12:14, 12:22, 13:35
// as a library
// The package is handed what it asks for, by `super` and by `new`, and its fields keep what it declares of them.
import { Shelf } from "shelf";
class Books extends Shelf {
  constructor(size: any) { super(size); }
  rename(to: any): void { this.label = to; }
}
class Plain extends Shelf { }
export const one = (): number => new Books("2").size;
export const two = (label: any): boolean => new Plain(2, label).full;
export const three = (): string => { const b = new Books(1); b.rename(3); return b.label; };
export const four = (): void => { new Plain(1).about = 3 as any; };
two("a");
three();
