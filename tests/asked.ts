// The same as run.ts asks of the checker's answers, for Vitest and for mutator, which puts a small fault into the checker and
// wants a test to fail.    npm run mutate        (npx vitest run: the tests alone)
//
// What the programs show under Node is taken from files: see checker.setup.ts. The tests stand in several files, checker.*.test.ts,
// each with its share of them: Vitest runs one file in one process, and several at once.
import { expect, test } from "vitest";
import { expected, found, held, judge } from "./held.ts";
import { load } from "../src/check.ts";
import { freeIn } from "../src/common.ts";
import { parts } from "./parts.ts";

const FILES = 4;
export function ask(file: number): void {
  // (which names the library's own things have is asked of the process once, and Vitest has put things of its own there: they do not show meanwhile)
  const { ownKeys } = Reflect, { program, source } = load("first.ts", "");
  Reflect.ownKeys = (v) => ownKeys(v).filter((k) => v !== globalThis || !/vitest|expect|matchers/.test(String(k)));
  const free = freeIn(program, source)("above");
  Reflect.ownKeys = ownKeys;
  const want = expected();
  const all: [string, () => void][] = [
    ["what Vitest has is not taken for the library's", () => { expect(free).toBe(true); }],
    ...Object.entries(parts).map(([name, wrongs]): [string, () => void] => [name, () => { expect(wrongs()).toEqual([]); }]),
    ...held("rules", "refused", "open", "closed", "joined", "library", "forms").map((h): [string, () => void] => [h.name, () => { expect(judge(h, h.kind === "refused" ? undefined : found(h), want.get(h.name)).wrong.join("\n")).toBe(""); }]),
  ];
  for (const [i, [name, run]] of all.entries()) if (i % FILES === file - 1) test(name, run);
}
