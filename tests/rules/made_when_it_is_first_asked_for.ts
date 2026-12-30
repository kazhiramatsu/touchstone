// What `x.a ??= v` leaves behind: the value that was there, or v. Where one was there it stores nothing at all.
class Context {
  readonly parent: Context | undefined;
  children: Map<string, Context> | undefined = undefined;
  names: string[] | undefined = undefined;
  constructor(parent: Context | undefined) { this.parent = parent; }
  child(name: string): Context {
    this.children ??= new Map<string, Context>();
    let found = this.children.get(name);
    if (found === undefined) { found = new Context(this); this.children.set(name, found); }
    return found;
  }
}
const called = (context: Context | undefined, name: string): void => {
  if (context !== undefined && context.parent !== undefined) { context.names ??= []; context.names.push(name); }
};

class Rare { exports: Map<string, string> | undefined = undefined; }
class Sym {
  private rare: Rare | undefined = undefined;
  private made(): Rare { let rare = this.rare; if (rare === undefined) { rare = new Rare(); this.rare = rare; } return rare; }
  get exports(): Map<string, string> | undefined { const rare = this.rare; return rare === undefined ? undefined : rare.exports; }
  set exports(value: Map<string, string> | undefined) { if (value === undefined && this.rare === undefined) return; this.made().exports = value; }
}
const into = (to: Map<string, string>, name: string): Map<string, string> => to.set(name, name);
const exported = (s: Sym, name: string): number => { s.exports ??= new Map<string, string>(); return into(s.exports, name).size; };

// (and a text that is not empty stays so)
class Label { text: string | undefined = undefined; }
const labelled = (l: Label): number => { l.text ||= "none"; return l.text.length; };

const root = new Context(undefined), s = new Sym(), l = new Label();
called(root.child("a"), "b"); called(root.child("a"), "c");
console.log(root.child("a").names, exported(s, "a"), exported(s, "b"), labelled(l), labelled(l));
export {};
