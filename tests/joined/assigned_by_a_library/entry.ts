// open: class.ts:2:8, class.ts:3:8, entry.ts:5:1, entry.ts:5:1, entry.ts:5:1, entry.ts:5:25, entry.ts:5:43, entry.ts:6:17, entry.ts:6:67, entry.ts:7:1
// as a library
// Whoever requires the entry gets what it assigns, and all that is in there.
import { A, same } from "./class.ts";
class Box { constructor(readonly a: A) {} put(x: any): A { return x; } }
namespace Box { export function of(x: any): A { return same(x); } function hidden(x: any): A { return x; } }
function nobody(x: any): A { return x; }
export = Box;
// nobody calls: class.ts:1:8, class.ts:3:17, entry.ts:6:76, entry.ts:7:10
