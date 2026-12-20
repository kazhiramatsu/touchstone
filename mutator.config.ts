// npm run mutate: every small change to the text of what no proof covers, and is there a test that fails?
//
//     npm run mutate -- --since main            only what has changed (answers are kept in .mutator/)
//     npm run mutate -- --include src/report.ts --reporter html
//
// tests/mutants.py has the faults that somebody thought of, and tells them by name. This has those that nobody thought of.
import { defineConfig } from "@mizchi/mutator";

export default defineConfig({
  // Not: the prover and its tables (a fault there is refused by the kernel), what only runs other programs (kernel.ts,
  // cli.ts, observe.ts) and what only prints for people (show.ts).
  include: ["src/lower.ts", "src/library.ts", "src/node.ts", "src/bundle.ts", "src/translations.ts", "src/ir.ts", "src/check.ts", "src/report.ts", "src/write.ts"],
  // (the texts of messages, which no test asks for word by word)
  excludedMutators: ["StringLiteral"],
  // (a change that leaves a name unused runs all the same)
  typecheckTsconfig: "tsconfig.mutants.json",
  concurrency: 3,
});
