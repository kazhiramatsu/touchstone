// no rule: entry.ts:3:1, entry.ts:4:13, entry.ts:4:27, entry.ts:4:36
// A module as a value has no rule, whatever it stands in.
import * as m from "./m.ts";
const o = { m }, p = { n: m }, q = m;
console.log(o.m.one, p.n.one, q.one);
