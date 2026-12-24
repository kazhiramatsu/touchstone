// open: entry.ts:9:56, entry.ts:9:68, entry.ts:9:68, entry.ts:9:68, entry.ts:9:81, entry.ts:9:135, entry.ts:10:29, entry.ts:10:43, entry.ts:11:82
// Types come from modules of which nothing runs, under names that stand for other things elsewhere.
import type { Node, Visitor } from "./types.ts";
import { Leaf, Branch, type Tree } from "./trees.ts";
interface Options { deep: boolean }
class Node2 { }
const count = (t: Tree, o: Options): number => (t instanceof Leaf ? 1 : o.deep ? t.parts.reduce((n, p) => n + count(p, o), 0) : 0);
const tree: Tree = new Branch([new Leaf("a"), new Branch([new Leaf("b")])]), node: Node<Leaf> = { value: new Leaf("c"), next: undefined };
const visitor: Visitor = { leaf: (l) => l.text, branch(b) { return b.parts.map((p) => (p instanceof Leaf ? this.leaf(p) : this.branch(p))).join("-"); } };
const l: Leaf = node.value, wrong: Leaf = tree as Leaf;
console.log(count(tree, { deep: true }), visitor.branch(tree as Branch), l.text, wrong.text, new Node2() instanceof Leaf);
