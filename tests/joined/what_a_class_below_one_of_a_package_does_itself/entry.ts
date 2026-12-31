// open: 8:44, 8:83, 9:3, 10:94
// in part: 10:46, 10:130, 14:14, 16:53
// as a library
// Who has an instance by the type of the package's class calls what the class below has in place of that, for its instances and for itself.
import { Shelf } from "shelf";
class Books extends Shelf {
  pages = 0;
  override put(text: string): this { const only: "a" = text as any; this.pages += only.length; return super.put(text); }
  override map<T>(f: (text: string) => T): [T] { return [f("a")]; }
  static override of<T extends typeof Shelf>(this: T, size: number): InstanceType<T> { const only: 1 = size as any; only; return new this(size) as InstanceType<T>; }
}
class Plain extends Shelf { }
const either = (size: number): Shelf => (size > 1 ? new Books(size) : new Plain(size));
const both = (size: number): typeof Shelf => (size > 1 ? Books : Plain);
export function put(size: number): number { return either(size).put("b").size; }
export function made(size: number): number { return both(size).of(2).size; }
// (and that gives a list with one element, of which the package says nothing)
export const mapped = (): [string] => { const s: Shelf = new Books(1); return s.map((text) => text) as any; };
export const count = (): number => Books.made + Plain.made;
put(1);
put(2);
made(1);
made(2);
mapped();
count();
