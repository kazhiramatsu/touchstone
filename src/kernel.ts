// Asks the kernel (kernel/, Lean) about a certificate.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Cert, Program } from "./ir.ts";

const KERNEL = process.env["TOUCHSTONE_KERNEL"] ?? fileURLToPath(new URL("../kernel/.lake/build/bin/touchstone-kernel", import.meta.url));

export type Goal = [place: number, classes: number[]];

export interface Verdict {
  accepted: boolean;
  /** For an accepted certificate, whether each goal is proved. */
  proved: boolean[];
  /** For a refused one, the instructions that it does not cover or that have no rule. */
  refused: [f: number, n: number][];
}

function run(command: string, input: unknown): string {
  const dir = mkdtempSync(join(tmpdir(), "touchstone-"));
  try {
    const file = join(dir, "input.json");
    writeFileSync(file, JSON.stringify(input));
    const r = spawnSync(KERNEL, [command, file], { encoding: "utf8", maxBuffer: 1 << 30 });
    if (r.error) throw new Error(`the kernel does not run (${KERNEL}; \`npm run kernel\` builds it): ${r.error.message}`);
    if (r.status !== 0) throw new Error(`the kernel: ${r.stderr.trim() || `exit status ${r.status}`}`);
    return r.stdout;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function ask(program: Program, goals: Goal[], cert: Cert): Verdict {
  // (the tests hold the kernel's reader to what was sent: what it proves, it proves of the program it read)
  if (process.env["TOUCHSTONE_ECHO"] && JSON.stringify(echo(program), sorted) !== JSON.stringify(program, sorted)) throw new Error("the kernel read another program than it was sent");
  const a = JSON.parse(run("check", { program, goals, cert })) as { accepted: boolean; proved?: boolean[]; refused?: [number, number][] };
  return { accepted: a.accepted, proved: a.proved ?? [], refused: a.refused ?? [] };
}

/** Keys in one order, as Lean prints them. */
function sorted(_k: string, v: unknown): unknown {
  return v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v;
}

/** The program as the kernel read it. */
export function echo(program: Program): Program { return JSON.parse(run("echo", { program })) as Program; }
