// The same as run.ts asks of the checker's answers, for Vitest and for mutator, which puts a small fault into the checker and
// wants a test to fail.    npm run mutate        (npx vitest run: the tests alone)
//
// What the programs show under Node is taken from files: see checker.setup.ts.
import { expect, test } from "vitest";
import { expected, found, held, judge } from "./held.ts";
import { load } from "../src/check.ts";
import { freeIn } from "../src/common.ts";
import { parts } from "./parts.ts";

// (which names the library's own things have is asked of the process once, and Vitest has put things of its own there: they do not show meanwhile)
const { ownKeys } = Reflect, { program, source } = load("first.ts", "");
Reflect.ownKeys = (v) => ownKeys(v).filter((k) => v !== globalThis || !/vitest|expect|matchers/.test(String(k)));
const free = freeIn(program, source)("above");
Reflect.ownKeys = ownKeys;
test("what Vitest has is not taken for the library's", () => { expect(free).toBe(true); });

const want = expected();
for (const [name, wrongs] of Object.entries(parts)) test(name, () => { expect(wrongs()).toEqual([]); });
for (const h of held("rules", "refused", "open", "closed", "joined", "library", "forms")) test(h.name, () => { expect(judge(h, h.kind === "refused" ? undefined : found(h), want.get(h.name)).wrong.join("\n")).toBe(""); });
