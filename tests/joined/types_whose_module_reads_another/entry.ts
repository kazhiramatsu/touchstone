// no rule: pair.ts:3:1
// A module that only types are taken from would read what another module declares, and stands before that one where the
// modules are one text: that has no rule.
import type { Pair } from "./pair.ts";
import { one } from "./one.ts";
class A { a = 1; }
const p: Pair = { left: one, right: one };
const a: A = new A();
console.log(p.left + p.right, a.a);
