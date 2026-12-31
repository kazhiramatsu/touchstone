// open: 9:7, 10:47, 10:62, 10:62, 10:86
// as a library
// Where the elements of a list with a hole change places the hole does too, and any index may be missing afterwards. No other name is:
// a thing that whoever calls this has handed over keeps all that its type says, whatever a guard says that it is.
declare class Leaf { type: string; up: Tree | null }
declare class Tree extends Leaf { under: Leaf[] }
declare function isTree(x: Leaf): x is Tree;
export const above = (x: Leaf): Leaf | null => (isTree(x) ? x : x.up);
const links: number[] = [1, 2, 3];
export const last = (at: number): number => { links[at] = 4; links.reverse(); return links.length; };
