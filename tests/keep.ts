// Runs the programs that asked.ts asks about under Node, several at once, and keeps what they show, as checker.setup.ts
// does one after the other.    node tests/keep.ts [--judge]
//
// (--judge: asks of the checker as it is what asked.ts asks. So the kernel's answers are kept as well, and a test that fails
// without a fault is found here, and not by each machine that looks for faults.)
import { expected, found, held, judge, keep } from "./held.ts";
import { shared } from "./share.ts";

const judged = process.argv.includes("--judge"), want = expected(), all = held("rules", "refused", "open", "closed", "joined", "library", "forms");
const wrong = await shared(all.length, (k) => {
  const h = all[k]!, runs = h.kind !== "refused";
  if (runs) keep(h);
  return judged ? judge(h, runs ? found(h) : undefined, want.get(h.name)).wrong.map((w) => `FAIL  ${h.name}: ${w}`) : [];
});
for (const w of wrong.flat()) console.log(w);
if (wrong.flat().length) process.exitCode = 1;
