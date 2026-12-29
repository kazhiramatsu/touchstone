// no rule: 6:1
// What `util.inspect` does where nothing else is said is the program's to choose, and it may have the getters run of whatever is printed.
import { inspect } from "node:util";
let x: string | undefined = "a";
const shown = { get a(): number { x = undefined; return 1; } };
(inspect as any).defaultOptions = { getters: true };
if (x !== undefined) { console.log(shown); const y: string = x; void y; }
export {};
