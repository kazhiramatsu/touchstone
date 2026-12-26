// What programs have shown under Node, in files: where the same program is to run again, recorded in the same way, its test
// takes that from there. So only what a change could have changed runs again. The same for what the kernel has answered: most
// of what the tests send it they have sent before, and to start it takes longer than what it does.
//
// TOUCHSTONE_FRESH=1 runs everything (as the checks on GitHub do, which begin with nothing). What nobody has asked for in a
// week is deleted.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkSource } from "../src/check.ts";
import { KERNEL, ask, sent } from "../src/kernel.ts";
import type { Keeper } from "../src/observe.ts";

const DIR = fileURLToPath(new URL("../node_modules/.cache/touchstone/runs/", import.meta.url)), WEEK = 7 * 24 * 3600 * 1000, fresh = process.env["TOUCHSTONE_FRESH"] !== undefined;
mkdirSync(DIR, { recursive: true });
export const keeper: Keeper = (by, make, sure) => (fresh ? make() : keptBy(by, make, sure));
const keptBy = <T>(by: readonly string[], make: () => T, sure: (made: T) => boolean): T => {
  const file = join(DIR, `${by.reduce((h, x) => h.update(x).update("\0"), createHash("sha256").update(process.version)).digest("hex").slice(0, 32)}.json`);
  try { const made = JSON.parse(readFileSync(file, "utf8")) as T; utimesSync(file, new Date(), new Date()); return made; } catch { }
  const made = make();
  // (another process may be writing the same)
  if (sure(made)) { writeFileSync(`${file}.${process.pid}`, JSON.stringify(made)); renameSync(`${file}.${process.pid}`, file); }
  return made;
};
// (its answers are those of this kernel, asked in this way: with a fault in either the kernel is asked. TOUCHSTONE_ANSWERS=keep
// has them kept with TOUCHSTONE_FRESH too, and =read adds none: what a checker with a fault in it sends nobody sends again.
// Under Vitest it is always such a one, but for the first run.)
const answers = process.env["TOUCHSTONE_ANSWERS"] ?? (fresh ? "none" : process.env["VITEST"] ? "read" : "keep");
let kernel: string[] | undefined;
const itself = (): string[] => { const { size, mtimeMs } = statSync(KERNEL); return ["the kernel", `${size} ${Math.floor(mtimeMs / 1000)}`, readFileSync(fileURLToPath(new URL("../src/kernel.ts", import.meta.url)), "utf8")]; };
const askKept: typeof ask = (...asked) => (answers === "none" ? ask(...asked) : keptBy([...(kernel ??= itself()), ...sent(...asked)], () => ask(...asked), () => answers === "keep"));
/** The checker, with the kernel's answers taken from there. */
export const checkKept: typeof checkSource = (program, source, limit, meant) => checkSource(program, source, limit, meant, askKept);
export function forget(): void { for (const f of readdirSync(DIR)) if (Date.now() - statSync(join(DIR, f)).mtimeMs > WEEK) rmSync(join(DIR, f), { force: true }); }
