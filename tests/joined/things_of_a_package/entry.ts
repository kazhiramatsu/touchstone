// as a library
// What a library gets from another package is what that declares, and the package does with what it is handed what its types say, as those do who call.
import { Queue, each, isBig, parts, version } from "queue";
import * as all from "queue";
export function words(text: string): string {
  const some: string[] = parts(text, { most: 2 });
  let out = version;
  each(some, (w, i) => { out += w.length + i; });
  return out;
}
export class Waiting {
  private readonly all = new Queue<() => number>();
  add(f: () => number): number { this.all.push(f); return this.all.size; }
  next(): number | undefined { return this.all.pop()?.(); }
}
export function first(n: number): string { return n + (new all.Queue<string>().push("a").push("b").pop() ?? all.version); }
export const again = all.parts;
const boxes = new Queue<{ n: number }>();
export function box(n: number): number { const x = boxes.push({ n }).pop(); if (x) x.n = 2; return x ? x.n : 0; }
const seen = { n: 1 };
export function asked(): number { isBig(seen); return seen.n; }
const w = new Waiting();
w.add(() => 1);
w.next();
words("a b c");
first(1);
box(1);
asked();
