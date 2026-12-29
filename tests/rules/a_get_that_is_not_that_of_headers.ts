// `get` of a table of the program's, or of a Map, is not that of a `Headers`, though the program has one: an element that stood there before stands there after.
class Table<T> { private readonly pages = new Map<number, (T | undefined)[]>(); private last = -1; private page: (T | undefined)[] | undefined = undefined;
  get(id: number): T | undefined { const page = this.pageOf(id >> 4); return page !== undefined ? page[id & 15] : undefined; }
  set(id: number, v: T | undefined): void { const index = id >> 4, page = this.pageOf(index); if (page !== undefined) page[id & 15] = v; else if (v !== undefined) { const made: (T | undefined)[] = []; for (let i = 0; i < 16; i++) made.push(undefined); made[id & 15] = v; this.pages.set(index, made); this.page = made; } }
  private pageOf(index: number): (T | undefined)[] | undefined { if (index !== this.last) { this.last = index; this.page = this.pages.get(index); } return this.page; } }
interface Node { id: number; mods: number }
class Context { readonly original = new Table<Node>(); readonly emit = new Table<{ flags: number }>();
  setOriginal(n: Node, o: Node): void { const e = this.original.get(n.id); if (e === undefined) { this.original.set(n.id, o); const x = this.emit.get(o.id); if (x !== undefined) this.emit.set(n.id, x); } else if (e !== o) throw new Error("a"); } }
class Tr { constructor(readonly context: Context) {} private next = 100;
  private replace(n: Node, mods: number): Node { const made: Node = { id: this.next++, mods }; this.context.setOriginal(made, n); return made; }
  all(members: Node[]): void { for (let i = 0; i < members.length; i++) members[i] = this.replace(members[i]!, 1 | members[i]!.mods); } }
const list: Node[] = [{ id: 1, mods: 0 }, { id: 2, mods: 4 }]; new Tr(new Context()).all(list);
void fetch("data:,x").then((r) => { console.log(r.status, r.headers.get("a")); });
export {};
