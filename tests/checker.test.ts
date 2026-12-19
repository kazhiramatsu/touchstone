// The same as run.ts asks of the checker's answers, for Vitest and for mutator, which puts a small fault into the checker and
// wants a test to fail.    npm run mutate        (npx vitest run: the tests alone)
//
// What the programs show under Node is taken from files: see checker.setup.ts.
import { expect, test } from "vitest";
import { expected, found, held, judge } from "./held.ts";

const want = expected();
for (const h of held("rules", "refused", "open", "closed", "library", "forms")) test(h.name, () => { expect(judge(h, h.kind === "refused" ? undefined : found(h), want.get(h.name)).wrong).toEqual([]); });
