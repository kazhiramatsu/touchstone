// open: 18:7, 18:21, 19:7, 19:21, 20:7, 20:22, 21:7, 21:25, 22:7, 22:25, 28:3, 28:3, 29:9, 34:7, 34:19, 36:7, 36:38, 36:38, 41:7, 43:7, 44:7, 46:7, 48:7, 50:7, 51:7, 51:30, 55:7, 56:7, 57:7, 57:34, 57:54, 59:7, 59:28, 59:48, 60:7, 61:7, 62:13, 62:40, 62:73, 62:101, 65:7, 65:16, 66:7, 66:33, 67:7, 67:47, 68:7, 68:15, 69:7, 69:32, 71:7, 73:7, 73:27, 73:27, 73:93, 73:93, 75:7, 75:18, 76:7, 76:30, 76:54, 81:17, 81:23, 82:9, 83:9, 86:18, 87:9, 96:9, 103:9, 110:11, 120:17, 120:23, 121:9, 122:9, 127:17, 128:9, 131:2, 131:2, 136:10, 137:9, 147:9, 156:9, 157:9
/// <reference types="node" />
// Adversarial and Node-verified edge cases for Task D:
// - process.stdout/stderr: fd/isTTY/columns can be undefined (piped or Worker), write overwritten, write callback mutating state
// - statSync/lstatSync: throwIfNoEntry:false, bigint:true (not Stats, bigint size), variable/spread/getter/as options
// - readdirSync: encoding:"buffer", withFileTypes:true + encoding:"buffer", withFileTypes:1 (truthy), variable options, Dirent.path is undefined
// - spawnSync: ENOENT stdout is undefined & output is null, stdio:"inherit" stdout is null, encoding:"" returns Buffer, 2-arg variable, non-literal options
// - spawn / ChildProcess: child.emit("exit"/"error", bad), child.on(dynamicEvent), child.listeners("exit")[0](bad), signal cannot be narrowed to single signal
// - cpuUsage getter mutating state, shadowed function names & user-defined `class Stats` not confused with Node's
import { Dirent, readdirSync, Stats, statSync } from "node:fs";
import { spawn, spawnSync } from "node:child_process";

class A { a = 1; }
class B { b = 2; }
class Box { v: A | B = new A(); }

// 1. process.stdout / process.stderr edge cases
const badFdOut: 1 = process.stdout.fd as any; // undefined inside Worker threads
const badFdErr: 2 = process.stderr.fd as any; // undefined inside Worker threads
const badTty: true = process.stdout.isTTY as any; // undefined when piped/file/Worker
const badCols: number = process.stdout.columns as any; // undefined when piped/file/Worker
const badRows: number = process.stdout.rows as any; // undefined when piped/file/Worker
console.log(typeof badFdOut, typeof badFdErr, typeof badTty, typeof badCols, typeof badRows);

// process.stdout.write callback runs asynchronously and can mutate state
const writeBox = new Box();
if (writeBox.v instanceof A) {
  process.stdout.write("", () => { writeBox.v = new B(); });
  const badAfterWriteCb: A = writeBox.v;
  console.log(badAfterWriteCb);
}

// Overwriting process.stdout.write must not keep returning boolean
const origWrite = process.stdout.write;
(process.stdout as any).write = () => 123;
const badOverwrittenWrite: boolean = process.stdout.write("");
(process.stdout as any).write = origWrite;
console.log(badOverwrittenWrite);

// 2. statSync edge cases
const badThrowFalse: Stats = statSync("/nonexistent_touchstone_open_xyz", { throwIfNoEntry: false }) as any;
const bigSt = statSync("/etc/hosts", { bigint: true });
const badBigAsStats: Stats = bigSt as any;
const badBigSizeNum: number = bigSt.size as any;
const varStatOpts: { bigint?: boolean; throwIfNoEntry?: boolean } = { bigint: true, throwIfNoEntry: false };
const badVarStat: Stats = statSync("/nonexistent_touchstone_open_xyz", varStatOpts) as any;
const spreadStatOpts = { bigint: true };
const badSpreadStat: number = statSync("/etc/hosts", { bigint: false, ...spreadStatOpts }).size as any;
const spreadArgs = ["/nonexistent_touchstone_open_xyz", { throwIfNoEntry: false }] as const;
const badSpreadArgStat: Stats = (statSync as any)(...spreadArgs);
const badGetterStat: Stats = statSync("/nonexistent_touchstone_open_xyz", { get throwIfNoEntry() { return false; } }) as any;
console.log(badThrowFalse, badBigAsStats instanceof Stats, typeof badBigSizeNum, badVarStat, typeof badSpreadStat, badSpreadArgStat, badGetterStat);

// 3. readdirSync edge cases
const badRdBufAsStr: string[] = readdirSync("/tmp", "buffer") as any;
const badRdDirentBufAsStr: Dirent<string>[] = readdirSync("/tmp", { withFileTypes: true, encoding: "buffer" }) as any;
const badRdTruthyWft: string[] = readdirSync("/tmp", { withFileTypes: 1 as any }) as any;
const varRdOpts: { withFileTypes?: boolean; encoding?: "utf8" | "buffer" } = { withFileTypes: true };
const badRdVar: string[] = readdirSync("/tmp", varRdOpts as any) as any;
const dt0 = readdirSync("/tmp", { withFileTypes: true })[0]!;
const badDirentPath: string = (dt0 as any).path; // undefined in Node 25
console.log(badRdBufAsStr.length >= 0, badRdDirentBufAsStr.length >= 0, badRdTruthyWft.length >= 0, badRdVar.length >= 0, badDirentPath);

// 4. spawnSync edge cases
const spFail = spawnSync("/nonexistent_touchstone_bin_xyz", [], { encoding: "utf8" });
const badSpFailStdout: string = spFail.stdout; // undefined on ENOENT
const badSpFailOutput: Array<string | null> = spFail.output; // null on ENOENT
const spInh = spawnSync(process.execPath, ["-e", ""], { stdio: "inherit", encoding: "utf8" });
const badSpInhStdout: string = spInh.stdout; // null with stdio: "inherit"
const spEmptyEnc = (spawnSync as any)(process.execPath, ["-e", ""], { encoding: "" });
const badSpEmptyEnc: string = (spEmptyEnc.status === 0 ? spEmptyEnc.stdout : "") as any; // Buffer when encoding is ""
const varSpOpts: { encoding?: "utf8"; stdio?: "inherit" } = { stdio: "inherit" };
const badSpVar: string = (spawnSync(process.execPath, ["-e", ""], varSpOpts).status === 0 ? spawnSync(process.execPath, ["-e", ""], varSpOpts).stdout : "") as any;
const maybeArgsOrOpts: string[] | { encoding: "utf8" } = { encoding: "utf8" };
const spTwoVar = spawnSync("/bin/echo", maybeArgsOrOpts as any);
const badSpTwoVar: Buffer = (spTwoVar.status === 0 ? spTwoVar.stdout : Buffer.alloc(0)) as any;
console.log(badSpFailStdout, badSpFailOutput, badSpInhStdout, Buffer.isBuffer(badSpEmptyEnc), badSpVar, typeof badSpTwoVar);

// 5. spawn / ChildProcess adversarial cases: manual emit, dynamic event, listeners(), narrow signal
const ch1 = spawn(process.execPath, ["-e", "process.exit(0)"]);
ch1.on("exit", (code, signal) => {
  const badCodeAfterEmit: number | null = code;
  const badSigAfterEmit: NodeJS.Signals | null = signal;
  void [badCodeAfterEmit, badSigAfterEmit];
});
ch1.on("error", (err) => {
  const badErrAfterEmit: Error = err;
  void badErrAfterEmit;
});
(ch1 as any).emit("exit", "evil-code", 999);
(ch1 as any).emit("error", "evil-err");

const ch2 = spawn(process.execPath, ["-e", "process.exit(0)"]);
const dynEv: string = Math.random() < 2 ? "custom" : "exit";
ch2.on(dynEv, (arg: any) => {
  const badDynArg: number = arg;
  void badDynArg;
});
(ch2 as any).emit("custom", "not-a-number");

const chSpawn = spawn(process.execPath, ["-e", "process.exit(0)"]);
chSpawn.on("spawn", ((arg: any) => {
  const badSpawnArg: number = arg;
  void badSpawnArg;
}) as any);

const ch3 = spawn(process.execPath, ["-e", "process.kill(process.pid, 'SIGTERM')"]);
ch3.on("exit", (_code, signal) => {
  if (signal !== null) {
    const badOnlySigkill: "SIGKILL" = signal as any;
    void badOnlySigkill;
  }
});

// newListener hook receives newly registered listeners, listeners() returns them, and event names coerce
const ch4 = spawn(process.execPath, ["-e", "process.exit(0)"]);
ch4.on("newListener", (_ev, fn) => {
  if (_ev === "exit") (fn as any)("from-newListener", 42);
});
ch4.on("exit", (code, signal) => {
  const badCodeNewListener: number | null = code;
  const badSigNewListener: NodeJS.Signals | null = signal;
  void [badCodeNewListener, badSigNewListener];
});

const ch5 = spawn(process.execPath, ["-e", "process.exit(0)"]);
ch5.on("exit", (code) => {
  const badCodeFromListeners: number | null = code;
  void badCodeFromListeners;
});
(ch5.listeners("exit")[0] as any)("from-listeners");

const onBox = new Box();
if (onBox.v instanceof A) {
  const ch6 = spawn(process.execPath, ["-e", "process.exit(0)"]);
  ch6.on({ toString() { onBox.v = new B(); return "exit"; } } as any, () => {});
  const badAfterOnCoerce: A = onBox.v;
  console.log(badAfterOnCoerce);
}

// 6. cpuUsage getter coercion + shadowed function names & user-defined `class Stats`
const cpuBox = new Box();
if (cpuBox.v instanceof A) {
  try {
    process.cpuUsage({ get user() { cpuBox.v = new B(); return 0; }, system: 0 });
  } catch {}
  const badAfterCpuGetter: A = cpuBox.v;
  console.log(badAfterCpuGetter);
}

{
  class Stats { size = "not-a-number"; }
  function statSync(_p: string): Stats { return new Stats(); }
  function readdirSync(_p: string, _o?: unknown): number[] { return [1]; }
  const userSt = statSync("/etc/hosts");
  const badUserStSize: number = userSt.size as any;
  const badUserRd: string[] = readdirSync("/tmp") as any;
  console.log(badUserStSize, badUserRd);
}
// in part: 42:7, 42:15, 44:31, 46:27, 48:31, 55:33, 56:47, 76:72, 80:7, 80:13, 81:1, 86:1, 93:7, 93:13, 95:1, 101:7, 101:17, 102:1, 107:7, 107:13, 108:1, 116:7, 116:13, 117:1, 120:1, 126:7, 126:13, 127:1, 131:2, 135:9, 135:15, 136:3
