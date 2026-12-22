// How much memory the process has in use.
//
// Node lets what nobody needs any more stay until as much again has come, or more. For a large program that is gigabytes: at
// the places where much of it has just become useless it is let go of at once.
import { getHeapStatistics, setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";

let gc: ((how: { type: "major"; execution: "sync"; flavor: "last-resort" }) => void) | undefined;
function collect(): void {
  if (!gc) { setFlagsFromString("--expose-gc"); gc = runInNewContext("gc") as NonNullable<typeof gc>; }
  // (the machine has back what is free then: otherwise Node keeps it for later)
  gc({ type: "major", execution: "sync", flavor: "last-resort" });
}

/** What nobody needs any more is let go of, where there may be much. */
export function letGo(): void { if (getHeapStatistics().used_heap_size > 0x1000_0000) collect(); }

/** Is most of the memory in use that Node gives the process? (Without any left it would end with no answer at all.) So many
 *  bytes are in use besides what Node looks after: they count too, for it is one machine. */
export function cramped(beside: number): boolean {
  // (what is new there has a part of the limit for itself)
  const full = (part: number): boolean => { const { used_heap_size: used, heap_size_limit: most } = getHeapStatistics(); return used + beside > part * (most - 0x1000_0000); };
  if (!full(0.8)) return false;
  collect();
  return full(0.7);
}
