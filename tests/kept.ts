// What programs have shown under Node, in files: where the same program is to run again, recorded in the same way, its test
// takes that from there. So only what a change could have changed runs again.
//
// TOUCHSTONE_FRESH=1 runs everything (as the checks on GitHub do, which begin with nothing). What nobody has asked for in a
// week is deleted.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Keeper } from "../src/observe.ts";

const DIR = fileURLToPath(new URL("../node_modules/.cache/touchstone/runs/", import.meta.url)), WEEK = 7 * 24 * 3600 * 1000, fresh = process.env["TOUCHSTONE_FRESH"] !== undefined;
mkdirSync(DIR, { recursive: true });
export const keeper: Keeper = (by, make, sure) => {
  if (fresh) return make();
  const file = join(DIR, `${by.reduce((h, x) => h.update(x).update("\0"), createHash("sha256").update(process.version)).digest("hex").slice(0, 32)}.json`);
  try { const made = JSON.parse(readFileSync(file, "utf8")) as ReturnType<typeof make>; utimesSync(file, new Date(), new Date()); return made; } catch { }
  const made = make();
  // (another process may be writing the same)
  if (sure(made)) { writeFileSync(`${file}.${process.pid}`, JSON.stringify(made)); renameSync(`${file}.${process.pid}`, file); }
  return made;
};
export function forget(): void { for (const f of readdirSync(DIR)) if (Date.now() - statSync(join(DIR, f)).mtimeMs > WEEK) rmSync(join(DIR, f), { force: true }); }
