// open: 4:14, 5:40, 12:17, 12:43, 13:15, 13:32, 15:16, 15:52, 16:14, 16:40, 24:12, 24:17, 24:75, 27:1, 28:3, 29:3, 30:23, 33:7, 33:22, 35:22, 38:12, 38:49, 38:50, 38:78, 40:25
// Nothing from outside has a private member of a class of the program's, so that nothing is found there and nothing is stored: to ask for it
// throws. But what a constructor returns gets those of the classes below it, whatever it is.
class Told { said = "gone out"; }
queueMicrotask(Object.assign(() => {}, { told: new Told() }));
const seen: unknown[] = [];
const pattern: any = new AbortController();

class Node {
  #children: Node[] = [];
  #size = 0;
  static sizeOf(n: Node): number { return n.#size; }
  static grow(n: Node): void { n.#size = 1; }
  static add(n: Node, to: Node): void { n.#children.push(to); }
  static first(n: Node): Node | undefined { return n.#children[0]; }
  static ask(n: Node): number { return n.#count(); }
  #count(): number { return this.#children.length; }
}
const node = new Node(), below = new Node();
Node.add(node, below);
Node.grow(node);
const size: number = Node.sizeOf(node), first: Node | undefined = Node.first(node), count: number = Node.ask(node);
seen.push(size, first === below, count);
for (const f of [Node.sizeOf, Node.grow, Node.first, Node.ask]) { try { f(pattern); } catch (e) { seen.push(e instanceof TypeError); } }

class Given { constructor(o: object) { return o; } }
class Marked extends Given {
  #mark = new Told();
  static of(o: any): Told { return o.#mark; }
  static mark(o: any, t: Told): void { o.#mark = t; }
}
new Marked(pattern);
const mark: number = Marked.of(pattern) as any;
seen.push(typeof mark);
Marked.mark(pattern, new Told());
console.log(seen.length);
// (a function of the library's has none, and none gets one there)
class Of { #f = new Told(); put(o: any): void { (o as Of).#f = new Told(); } get(): Told { return this.#f; } }
try { new Of().put(Map.prototype.get); } catch { }
new Of().put(new Of()); new Of().get();
