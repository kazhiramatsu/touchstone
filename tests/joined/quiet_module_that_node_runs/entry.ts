// open: entry.ts:6:33, entry.ts:6:37
// `import { type Shape }` makes Node run shapes.ts first, where TypeScript's translation runs it after other.ts, which
// prints. Nothing runs in shapes.ts that anyone could see, so the order is not seen either: the program is asked as it is.
import { type Shape } from "./shapes.ts";
import { make } from "./make.ts";
for (const s of make()) { const t = s as Shape; console.log(t instanceof Object); }
