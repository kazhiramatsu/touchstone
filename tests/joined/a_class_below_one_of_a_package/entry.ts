// as a library
// What a class has from one of a package above it is what that declares: its fields, its methods, what is static there.
import { Box, Shelf, Task } from "shelf";
class Books extends Shelf {
  readonly titles: string[] = [];
  pages = 0;
  constructor(size: number) { super(size, "books"); this.note = this.label + this.size; }
  protected override taken(text: string, at: number): void { if (at >= 0) this.titles.push(text); }
  override put(text: string): this { this.pages += text.length; return super.put(text); }
  told(): string { this.about = "some"; return (this.full ? this.about : this.label) + (this.note ?? "") + Books.made; }
}
class Plain extends Shelf { }
class Text extends Box<string> { twice(): string { return this.get() + this.one; } }
class Told extends Task { override run(n: number): string { return "a".repeat(n); } }
export function books(texts: readonly string[]): string {
  const all = new Books(2);
  for (const t of texts) all.put(t).put("and");
  all.run();
  return all.titles.join(all.told()) + all.pages;
}
export function heard(text: string): number {
  let n = 0;
  new Plain(3, "plain").on("put", (t) => { n += t.length; }).on("run", (by) => { n += by; }).put(text).run();
  return n;
}
export const lengths = (text: string): number[] => new Plain(1).put(text).map((t) => t.length);
export const pages = (): number => { let n = Books.of(2).put("a").pages; new Books(1).with((b) => { n += b.pages; }); return n; };
export const started = (): string => new Told().start();
export const twice = (): string => new Text("a").twice();
export const asShelf = (): Shelf => new Books(1);
export const up = (b: Books): Shelf => b;
books(["one", "two"]);
heard("text");
lengths("text");
pages();
started();
twice();
asShelf().run();
up(new Books(1));
