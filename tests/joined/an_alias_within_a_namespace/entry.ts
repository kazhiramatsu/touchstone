// no rule: entry.ts:5:3
// `import a = p` within a namespace is of that namespace, and no name of a module.
import { C } from "./other.ts";
namespace m { export namespace p { export function f(): number { return 1; } }
  import a = p; export const x: number = a.f(); }
console.log(new C(), m.x);
