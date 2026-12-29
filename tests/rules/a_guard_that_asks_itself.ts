// open: 7:62, 8:1, 8:1, 9:1, 9:14, 9:40, 9:51, 9:64, 9:80, 9:94
// as a library
// A guard that asks itself of the parts says of the thing what it asks there, and nothing of the parts of parts: there is no end to these. (Each part
// asked for once more with all that may stand there had taken minutes with two of them.)
interface Tree { value: number; left: Tree | null; right: Tree | null }
function isTree(x: any): x is Tree { return typeof x === "object" && x !== null && typeof x.value === "number" && (x.left === null || isTree(x.left)) && (x.right === null || isTree(x.right)); }
export function top(x: unknown): number { return isTree(x) ? x.value : 0; }
export function sum(x: unknown): number { return isTree(x) ? all(x) : 0; }
function all(t: Tree): number { return t.value + (t.left ? all(t.left) : 0) + (t.right ? all(t.right) : 0); }
