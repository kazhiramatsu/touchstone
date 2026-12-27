// open: object.ts:4:1, object.ts:4:54, part.ts:2:25, part.ts:2:46, part.ts:3:1, part.ts:3:10, entry.ts:15:14, entry.ts:15:28, entry.ts:15:35, entry.ts:16:14, entry.ts:16:34, entry.ts:16:41, entry.ts:16:41, entry.ts:16:51, entry.ts:17:7, entry.ts:18:36, entry.ts:19:5, entry.ts:19:5, entry.ts:19:5, entry.ts:19:66, entry.ts:19:67, entry.ts:19:73, entry.ts:19:73
// Modules that run each other by `require`, where the statement stands: what one assigns takes its place, whatever that is.
import { say, A, B } from "./plain.ts";
import add = require("./func.ts");
import Money = require("./merged.ts");
import table = require("./object.ts");
import part = require("./part.ts");
import then = require("./of_that_time.ts");
import again = require("./handed_on.ts");
import type Only = require("./only_a_type.ts");
import Used = require("./only_a_type.ts");
say("the entry");
const a: A = add(new A(), new A());
const m = new Money(new A()), kept: A = m.kept, given: A = Money.of(m), rate: Money.Rate = { by: 1 };
const t: A = table.make(), u: A = table.wrong;
const p: A = part.pass(new A()), q: A = part.pass(new B() as any);
const old: A = then as any, now: A = again(new A(), a);
const only: Only = { x: new A() }, used: Used = { x: new B() as any };
say([a, kept, given, rate, t, u, p, q, old, now, only, used].map((x) => x.constructor.name).join());
export = say;
