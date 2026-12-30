// Asks the kernel (kernel/, Lean) about a certificate.
import { spawnSync } from "node:child_process";
import { closeSync, mkdtempSync, openSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Cert, Program } from "./ir.ts";

export const KERNEL = process.env["TOUCHSTONE_KERNEL"] ?? fileURLToPath(new URL("../kernel/.lake/build/bin/touchstone-kernel", import.meta.url));

export type Goal = [place: number, ty: number];

export interface Verdict {
  accepted: boolean;
  /** For an accepted certificate, whether each goal is proved. */
  proved: boolean[];
  /** For a refused one, the instructions that it does not cover or that have no rule. */
  refused: [f: number, n: number][];
  /** For an accepted certificate, whether the kernel verified that every read/written place in reachable contexts is written and belongs to an enclosing function. */
  wellFormed?: boolean;
}

/** The parts of a program and those of a certificate, as the kernel asks for them. */
const PROGRAM = ["fns", "classes", "home", "hint", "out", "kept", "given", "shapes", "types"] as const;
const CERT = ["vals", "sets", "ctxs", "enter", "outer", "site", "place", "field", "elems", "anys", "getters", "setters", "links", "finds", "thrown", "coerced", "evals", "deleted", "shrunk", "apart", "below", "apartTypes"] as const;
type Part = [name: string, part: unknown];
const parts = <K extends string>(of: { [k in K]: unknown }, names: readonly K[]): Part[] => names.map((k) => [k, of[k]]);
/** What it reads (kernel/Touchstone/Json.lean): the name of each part in a line, and then its entries, some of them in each
 *  line, and an empty array behind the last; or its value. */
function* lines(input: Part[]): Generator<string> {
  for (const [name, part] of input) {
    yield `${JSON.stringify(name)}\n`;
    if (Array.isArray(part)) for (let i = 0; i < part.length; i += SOME) yield `${JSON.stringify(part.slice(i, i + SOME))}\n`;
    yield `${JSON.stringify(Array.isArray(part) ? [] : part)}\n`;
  }
}
// (a line of many is a text so long that Node keeps it until it looks through everything)
const SOME = 100;

function run(command: string, input: Part[]): string {
  const dir = mkdtempSync(join(tmpdir(), "touchstone-"));
  try {
    const file = join(dir, "input"), to = openSync(file, "w");
    try { for (const l of lines(input)) writeFileSync(to, l); } finally { closeSync(to); }
    const r = spawnSync(KERNEL, [command, file], { encoding: "utf8", maxBuffer: 1 << 30 });
    if (r.error) throw new Error(`the kernel does not run (${KERNEL}; \`npm run kernel\` builds it): ${r.error.message}`);
    if (r.status !== 0) throw new Error(`the kernel: ${r.stderr.trim() || `exit status ${r.status}`}`);
    return r.stdout;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const inputs = (program: Program, goals: Goal[], cert: Cert): Part[] => [...parts(program, PROGRAM), ["goals", goals], ...parts(cert, CERT)];
/** All that the kernel is sent for an answer. (The tests keep its answers by this.) */
export const sent = (...asked: Parameters<typeof ask>): Iterable<string> => lines(inputs(...asked));
export function ask(program: Program, goals: Goal[], cert: Cert): Verdict {
  // Verify on every run (in a single kernel invocation) that the kernel read back the exact program it was sent.
  const verifyEcho = !process.env["TOUCHSTONE_NO_ECHO"];
  const raw = run(verifyEcho ? "check-echo" : "check", inputs(program, goals, cert));
  const nl = raw.indexOf("\n"), first = nl < 0 ? raw : raw.slice(0, nl), second = nl < 0 ? "" : raw.slice(nl + 1).trim();
  if (verifyEcho && JSON.stringify(JSON.parse(second), sorted) !== JSON.stringify(program, sorted)) throw new Error("the kernel read another program than it was sent");
  const a = JSON.parse(first) as { accepted: boolean; proved?: boolean[]; refused?: [number, number][]; wellFormed?: boolean };
  return { accepted: a.accepted, proved: a.proved ?? [], refused: a.refused ?? [], ...(a.wellFormed === undefined ? {} : { wellFormed: a.wellFormed }) };
}

/** Keys in one order, as Lean prints them. */
function sorted(_k: string, v: unknown): unknown {
  return v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v;
}

/** The program as the kernel read it. */
export function echo(program: Program): Program { return JSON.parse(run("echo", parts(program, PROGRAM))) as Program; }
