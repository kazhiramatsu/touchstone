// no rule: entry.ts:6:1, entry.ts:7:1, entry.ts:8:1, entry.ts:9:1, entry.ts:14:1, entry.ts:15:1, entry.ts:17:10, entry.ts:18:22, entry.ts:18:42
// What modules that run each other by `require` do otherwise than one text would.
import { A, say } from "./plain.ts";
import first = require("./of_objects.ts");
import type { T } from "./plain.ts";
import * as all from "./of_objects.ts";
import { a } from "./of_objects.ts";
import plain = require("./plain.ts");
export import handed = require("./of_objects.ts");
import lost = require("./of_a_namespace.ts");
import Only from "./of_a_class.ts";
import Types = require("./plain.ts");
say("first");
import late = require("./of_objects.ts");
import { later } from "./later.ts";
import type { T as Late } from "./types.ts";
const t: lost.T = new A(), only: Only | undefined = undefined, types: Types.T = new A(), of: Late = new A();
say([first.a, all.a, a, plain.a, late.a, handed.a, later, lost.a, t, only, types, of]);
