// open: 18:7, 19:7, 20:7, 24:7, 28:9, 47:11, 48:11, 51:9, 59:11, 69:9, 79:7, 86:9, 87:9, 93:7, 94:7, 102:7, 103:7, 104:7
// Adversarial cases for `process.exit`, `process.reallyExit`, `process.kill`, `Buffer.compare`,
// throwing `"exit"` listeners, shadowed `process`, and optional calls `process.exit?.()`.
declare global {
  namespace NodeJS {
    interface Process {
      reallyExit(code?: number): never;
    }
  }
}

class A { a = 1; }
class B { b = 2; }
class Box { v: A | B = new A(); }
class Outer { inner = new Box(); }

// Buffer.compare can return each of -1, 0, and 1
const badNoNeg: 0 | 1 = Buffer.compare(Buffer.from("a"), Buffer.from("b")) as any;
const badNoZero: -1 | 1 = Buffer.compare(Buffer.from("a"), Buffer.from("a")) as any;
const badNoPos: -1 | 0 = Buffer.compare(Buffer.from("b"), Buffer.from("a")) as any;
console.log(badNoNeg, badNoZero, badNoPos);

// process.kill returns true (not false) and coerces its arguments
const badKillFalse: false = process.kill(process.pid, 0) as any;
const killBox = new Box();
if (killBox.v instanceof A) {
  process.kill({ valueOf() { killBox.v = new B(); return process.pid; } } as any, 0);
  const badAfterKillCoerce: A = killBox.v;
  console.log(badKillFalse, badAfterKillCoerce);
}

// A throwing `"exit"` listener runs synchronously inside `process.exit()`, mutating state and entering `catch`
const exitBox = new Box();
const outer = new Outer();
let throwInExit = true;
process.on("exit", () => {
  exitBox.v = new B();
  outer.inner.v = new B();
  if (throwInExit) throw new Error("exit listener threw");
});
if (exitBox.v instanceof A) {
  let localInTry: A | B = new A();
  try {
    localInTry = new B();
    process.exit();
  } catch {
    const badInCatch: A = exitBox.v;
    const badLocalInCatch: A = localInTry;
    console.log(badInCatch, badLocalInCatch);
  }
  const badAfterTry: A = exitBox.v;
  console.log(badAfterTry);
}
function callExit(): never { process.exit(); }
if (outer.inner.v instanceof A) {
  try {
    callExit();
  } catch {
    const badDeepCatch: A = outer.inner.v;
    console.log(badDeepCatch);
  }
}
throwInExit = false;

// Invalid argument to `process.exit(arg)` throws into `catch` and continues
try {
  process.exit({ valueOf() { return 0; } } as any);
} catch {
  const badExitArgCatch: A = new B() as any;
  console.log(badExitArgCatch);
}

// `process.reallyExit(arg)` coerces its argument before exiting (verified without exiting this test process)
let reallyHit: A | B = new A();
function maybeReallyExit(run: boolean): void {
  if (run) process.reallyExit({ valueOf() { reallyHit = new B(); return 0; } } as any);
}
maybeReallyExit(false);
const badReallyCoerce: A = reallyHit;
console.log(badReallyCoerce);

// Shadowed `process` or unrelated objects named `exit` / `kill` / `compare` are not treated as Node's
function shadowed(process: { exit(n: number): number; kill(p: number): boolean }): void {
  let x: A | B = new B();
  if (x instanceof B) process.exit(1);
  const badShadowedNarrow: A = x as any;
  const badShadowedKill: true = process.kill(1) as any;
  console.log(badShadowedNarrow, badShadowedKill);
}
shadowed({ exit: () => 42, kill: () => false });

const other = { exit: () => 42, compare: () => 99 };
const badOtherExit: never = other.exit() as any;
const badOtherCompare: -1 | 0 | 1 = other.compare() as any;
console.log(badOtherExit, badOtherCompare);

// Optional calls `process.exit?.(0)` and `process.kill?.(...)` can return undefined if deleted
delete (process as any).exit;
delete (process as any).kill;
let maybeOpt: A | B = new B();
if (maybeOpt instanceof B) process.exit?.(0);
const badOptNarrow: A = maybeOpt as any;
const badOptRet: never = process.exit?.(0) as any;
const badOptKill: true = process.kill?.(process.pid, 0) as any;
console.log(badOptNarrow, badOptRet, badOptKill);
