// open: entry.ts:6:7, entry.ts:6:23
// `export default f` of a function on which the module puts something, before the export and after it.
import hash from "./lib.ts";
const seed: number = hash.SEED, kind: string = hash.kind;
console.log(hash("a"), hash(1), seed + 1, kind.length);
const wrong: number = hash.kind as unknown as number;
console.log(typeof wrong);
