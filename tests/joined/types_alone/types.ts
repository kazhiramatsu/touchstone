import type { Branch, Leaf } from "./trees.ts";
export interface Options { wide: number }
export interface Node<T> { value: T; next: Node<T> | undefined; options?: Options }
export type Visitor = { leaf(l: Leaf): string; branch(b: Branch): string };
class Never { x = 1; }
export const unused = new Never();
