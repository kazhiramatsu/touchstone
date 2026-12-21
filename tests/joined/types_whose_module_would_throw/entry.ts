// no rule: dep.ts:2:1, dep.ts:2:8, dep.ts:3:1
// A module that only types are taken from does not run: this one would throw. Its text is there for its types, and what
// it would run has no rule.
import type { A } from "./dep.ts";
class B { b = 2; }
function use(x: A | undefined) { return x?.a; }

function pick(flag: boolean): unknown {
  return flag ? undefined : new B();
}

const u = pick(true);
console.log(use(u as A));
