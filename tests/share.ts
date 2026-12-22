// The work of a test in several processes at once: each is this same command again, is told one piece after the other, and
// hands back what came of it.
//
// How many: TOUCHSTONE_JOBS, or two less than the machine has. With one everything stays in this process.
import { fork } from "node:child_process";
import { availableParallelism } from "node:os";
import "./sparing.ts";

/** (Set for a process that does pieces, and to be taken off for what it starts itself.) */
export const WORKER = "TOUCHSTONE_WORKER";
/** Does this process do pieces for another? (Then it says nothing itself, and whatever follows `shared` never runs in it.) */
export const isWorker = process.env[WORKER] !== undefined;

/** Does each of the `count` pieces, and gives what came of them in their order. `then` is told of each when it is done; where
 *  it gives false nothing more is begun. (What a piece gives goes from one process to another: plain things.) */
export async function shared<T>(count: number, work: (k: number) => T | Promise<T>, then: (made: T, k: number) => boolean | void = () => { }): Promise<T[]> {
  if (isWorker) {
    process.on("message", (k: number) => { void Promise.resolve(work(k)).then((made) => process.send!([k, made])); });
    process.on("disconnect", () => process.exit(0));
    process.send!("ready");
    return new Promise<T[]>(() => { });
  }
  const jobs = Math.min(count, Number(process.env["TOUCHSTONE_JOBS"]) || Math.max(1, availableParallelism() - 2)), out: T[] = [];
  if (jobs <= 1) { for (let k = 0; k < count; k++) { out[k] = await work(k); if (then(out[k]!, k) === false) break; } return out; }
  let next = 0, stop = false;
  await new Promise<void>((done, fail) => {
    let alive = jobs;
    for (let j = 0; j < jobs; j++) {
      // (what `sparing.ts` is for, and what only a new process can be told)
      const p = fork(process.argv[1]!, process.argv.slice(2), { execArgv: [...process.execArgv, "--max-semi-space-size=8"], env: { ...process.env, [WORKER]: String(j) }, stdio: ["ignore", "inherit", "inherit", "ipc"] });
      let at: number | undefined;
      p.on("message", (m: "ready" | [number, T]) => {
        if (m !== "ready") { out[m[0]] = m[1]; at = undefined; if (then(m[1], m[0]) === false) stop = true; }
        if (stop || next >= count) { p.disconnect(); return; }
        p.send(at = next++);
      });
      p.on("exit", (code, signal) => { if (at !== undefined) { stop = true; fail(new Error(`piece ${at} ended its process (${signal ?? code})`)); } if (--alive === 0) done(); });
    }
  });
  return out;
}
