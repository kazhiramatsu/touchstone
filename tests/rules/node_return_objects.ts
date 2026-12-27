// open: 10:24, 11:24, 12:7, 13:26, 14:36, 15:39, 16:39, 17:35, 18:35, 73:7, 73:16, 74:5, 83:7, 83:15, 84:5, 89:7, 89:15, 90:5, 91:25, 92:25, 95:7, 95:18, 96:5, 100:7, 100:15, 101:5, 102:20
/// <reference types="node" />
// Node API return objects: `process.stdout`/`stderr`, `statSync`/`lstatSync`/`fstatSync`,
// `readdirSync` (`Dirent`), `spawnSync`, `spawn` (`ChildProcess` + `on("exit"/"error")`),
// `process.cpuUsage()`, `process.threadCpuUsage()`, and `process.memoryUsage()`.
import { closeSync, Dirent, fstatSync, lstatSync, openSync, readdirSync, Stats, statSync } from "node:fs";
import { ChildProcess, spawn, spawnSync } from "node:child_process";

// 1. process.stdout / process.stderr
const okOut: boolean = process.stdout.write("");
const okErr: boolean = process.stderr!.write("");
const streamAlias = process.stdout;
const okAlias: boolean = streamAlias.write("");
const maybeTty: true | undefined = process.stdout.isTTY;
const maybeCols: number | undefined = process.stdout.columns;
const maybeRows: number | undefined = process.stdout.rows;
const maybeFdOut: 1 | undefined = process.stdout.fd;
const maybeFdErr: 2 | undefined = process.stderr.fd;
console.log(okOut, okErr, okAlias, typeof maybeTty, typeof maybeCols, typeof maybeRows, typeof maybeFdOut, typeof maybeFdErr);

// 2. statSync / lstatSync / fstatSync
const st: Stats = statSync("/etc/hosts");
const lst: Stats = lstatSync("/etc/hosts");
const fd = openSync("/etc/hosts", "r");
const fst: Stats = fstatSync(fd);
closeSync(fd);
const stSize: number = st.size;
const stMtimeMs: number = st.mtimeMs;
const stIsFile: boolean = st.isFile();
const stIsDir: boolean = st.isDirectory();
const stIsLink: boolean = lst.isSymbolicLink();
const stMtime: Date = st.mtime;
const fstSize: number = fst.size;
const stInst: boolean = st instanceof Stats;
console.log(stSize >= 0, stMtimeMs >= 0, stIsFile, stIsDir, stIsLink, stMtime instanceof Date, fstSize >= 0, stInst);

const stExplicitThrow: Stats = statSync("/etc/hosts", { throwIfNoEntry: true, bigint: false });
const stMaybe: Stats | undefined = statSync("/nonexistent_touchstone_task_d_xyz", { throwIfNoEntry: false });
const lstMaybe: Stats | undefined = lstatSync("/nonexistent_touchstone_task_d_xyz", { throwIfNoEntry: false });
const stBig = statSync("/etc/hosts", { bigint: true });
const bigSize: bigint = stBig.size;
const bigNs: bigint = stBig.mtimeNs;
const bigDate: Date = stBig.atime;
const bigIsFile: boolean = stBig.isFile();
const stBigMaybe = statSync("/nonexistent_touchstone_task_d_xyz", { bigint: true, throwIfNoEntry: false });
const bigOrZero: bigint = stBigMaybe !== undefined ? stBigMaybe.size : 0n;
console.log(stExplicitThrow.size >= 0, stMaybe === undefined, lstMaybe === undefined, bigSize >= 0n, bigNs >= 0n, bigDate instanceof Date, bigIsFile, bigOrZero === 0n);

// 3. readdirSync / Dirent
const rdStrs: string[] = readdirSync("/tmp");
const rdUtf8: string[] = readdirSync("/tmp", "utf8");
const rdBufs: Buffer[] = readdirSync("/tmp", "buffer");
const rdBufsObj: Buffer[] = readdirSync("/tmp", { encoding: "buffer" });
const rdDirents: Dirent<string>[] = readdirSync("/tmp", { withFileTypes: true });
let direntStrOk = true;
for (const entry of rdDirents) {
  const name: string = entry.name;
  const parent: string = entry.parentPath;
  const kind: boolean = entry.isFile() || entry.isDirectory() || entry.isSymbolicLink() || entry.isFIFO() || entry.isSocket() || entry.isBlockDevice() || entry.isCharacterDevice();
  if (!(entry instanceof Dirent) || typeof name !== "string" || typeof parent !== "string") direntStrOk = false;
  void kind;
}
const rdDirentBufs: Dirent<Buffer>[] = readdirSync("/tmp", { withFileTypes: true, encoding: "buffer" });
let direntBufOk = true;
for (const entry of rdDirentBufs) {
  const name: Buffer = entry.name;
  const parent: string = entry.parentPath;
  if (!Buffer.isBuffer(name) || typeof parent !== "string") direntBufOk = false;
}
console.log(Array.isArray(rdStrs), Array.isArray(rdUtf8), Array.isArray(rdBufs), Array.isArray(rdBufsObj), direntStrOk, direntBufOk);

// 4. spawnSync
const spUtf8 = spawnSync(process.execPath, ["-e", "process.stdout.write('ok')"], { encoding: "utf8", stdio: ["inherit", "pipe", "pipe"] });
if (spUtf8.status === 0) {
  const out: string = spUtf8.stdout;
  const err: string = spUtf8.stderr;
  for (const part of spUtf8.output) {
    const p: string | null = part;
    void p;
  }
  console.log(out.trim(), err.length === 0);
}
const spDef = spawnSync(process.execPath, ["-e", "process.stdout.write('ok')"]);
if (spDef.status === 0) {
  const outBuf: Buffer = spDef.stdout;
  const errBuf: Buffer = spDef.stderr;
  console.log(Buffer.isBuffer(outBuf), Buffer.isBuffer(errBuf));
}
const spInh = spawnSync(process.execPath, ["-e", ""], { stdio: "inherit", encoding: "utf8" });
if (spInh.status === 0) {
  const outNull: null = spInh.stdout;
  const errNull: null = spInh.stderr;
  console.log(outNull, errNull);
}
const spTwoArg = spawnSync("/bin/echo", { encoding: "utf8" });
if (spTwoArg.status === 0) {
  const s: string = spTwoArg.stdout;
  console.log(typeof s);
}
const spErr = spawnSync("/nonexistent_touchstone_bin_xyz", [], { encoding: "utf8" });
if (spErr.error !== undefined) {
  const e: Error = spErr.error;
  console.log(e instanceof Error);
}

// 5. spawn / ChildProcess + on("error") / on("exit") / once("close")
const child: ChildProcess = spawn(process.execPath, ["-e", "process.exit(0)"]);
const cPid: number | undefined = child.pid;
const cExitCode: number | null = child.exitCode;
const cSigCode: NodeJS.Signals | null = child.signalCode;
const cKilled: boolean = child.killed;
const rOnErr: ChildProcess = child.on("error", (error) => {
  const e: Error = error;
  void e.message;
});
const rOnExit: ChildProcess = child.on("exit", (code, signal) => {
  const c: number | null = code;
  const s: NodeJS.Signals | null = signal;
  void [c, s];
});
const rOnceClose: ChildProcess = child.once("close", (code, signal) => {
  const c: number | null = code;
  const s: NodeJS.Signals | null = signal;
  void [c, s];
});
console.log(child instanceof ChildProcess, typeof cPid, cExitCode, cSigCode, cKilled, rOnErr === child, rOnExit === child, rOnceClose === child);

// 6. process.cpuUsage(), process.threadCpuUsage(), process.memoryUsage()
const cpu1: NodeJS.CpuUsage = process.cpuUsage();
const cpu2: NodeJS.CpuUsage = process.cpuUsage(cpu1);
const tcpu1: NodeJS.CpuUsage = process.threadCpuUsage();
const tcpu2: NodeJS.CpuUsage = process.threadCpuUsage(tcpu1);
const mem: NodeJS.MemoryUsage = process.memoryUsage();
const memNums: number[] = [mem.rss, mem.heapTotal, mem.heapUsed, mem.external, mem.arrayBuffers];
console.log(cpu1.user >= 0, cpu2.system >= 0, tcpu1.user >= 0, tcpu2.system >= 0, memNums.every((n) => n >= 0));
// in part: 40:7, 40:15, 41:25, 42:23, 43:23, 44:28, 45:7, 45:20, 46:54, 52:7, 52:26, 53:7, 53:29, 63:7, 63:40, 65:12, 65:21, 66:9, 66:24, 67:26, 85:9, 85:26, 86:9, 86:26, 107:29
