// no rule: dep.ts:3:1, entry.ts:6:1
// `import { type M }` takes only a type, and TypeScript's translation leaves it out, but Node's keeps it, and runs the
// module there: in which order the modules run depends on who translates them. Since its types alone are taken from it,
// the module that would run is one of which nothing runs, and what it runs has no rule as well.
import { box, A } from "./shared.ts";
import { type M } from "./dep.ts";

function use(x: A, _m?: M): number {
  return x.a;
}

console.log(use(box.v as A));
