// open:
// `process.exit`, `process.abort`, and `process.reallyExit` never return (narrowing branches, eliminating fallthrough,
// and unwrapping `??`), `process.kill` returns `true`, and `Buffer.compare` returns `-1 | 0 | 1`.
import { exit } from "node:process";

declare global {
  namespace NodeJS {
    interface Process {
      reallyExit(code?: number): never;
    }
  }
}

class A { a = 1; }
class B { b = 2; }

// Fixed returns: process.kill() -> true, Buffer.compare() -> -1 | 0 | 1
const killed: true = process.kill(process.pid, 0);
const cmpLt: -1 | 0 | 1 = Buffer.compare(Buffer.from("a"), Buffer.from("b"));
const cmpEq: -1 | 0 | 1 = Buffer.compare(Buffer.from("a"), Buffer.from("a"));
const cmpGt: -1 | 0 | 1 = Buffer.compare(Buffer.from("b"), Buffer.from("a"));
console.log(killed, cmpLt, cmpEq, cmpGt);

// Narrowing after `if (...) process.exit/abort/reallyExit`
function needAExit(x: A | B): A {
  if (!(x instanceof A)) process.exit(1);
  return x;
}
function needAAbort(x: A | B): A {
  if (!(x instanceof A)) process.abort();
  return x;
}
function needAReallyExit(x: A | B): A {
  if (!(x instanceof A)) process.reallyExit(1);
  return x;
}
function needAImportedExit(x: A | B): A {
  if (!(x instanceof A)) exit(1);
  return x;
}
console.log(needAExit(new A()).a, needAAbort(new A()).a, needAReallyExit(new A()).a, needAImportedExit(new A()).a);

// Definite assignment, flow-sensitive join, and switch no-fallthrough with process.exit
function assigned(flag: boolean): number {
  let v: number;
  if (flag) process.exit(1);
  else v = 42;
  return v;
}
function flowJoin(flag: boolean): A {
  let v: A | B = new B();
  if (flag) process.exit(1);
  else v = new A();
  return v;
}
function switched(k: 0 | 1): string {
  switch (k) {
    case 0: process.exit(1);
    case 1: return "ok";
  }
}
console.log(assigned(false), flowJoin(false).a, switched(1));

// Non-null unwrap with `?? process.exit(1)` and helper function ending in `process.exit(1)`
function die(): never {
  process.exit(1);
}
const dieArrow = (): never => process.exit(1);
function unwrapDirect(x: A | undefined): A {
  const y: A = x ?? process.exit(1);
  return y;
}
function unwrapHelper(x: A | undefined): A {
  const y: A = x ?? die();
  return y;
}
function unwrapNarrow(x: A | B | undefined): A {
  if ((x ?? process.exit(1)) instanceof A) return x;
  return new A();
}
function returnExit(flag: boolean): never {
  if (flag) return process.exit(1);
  return dieArrow();
}
console.log(unwrapDirect(new A()).a, unwrapHelper(new A()).a, unwrapNarrow(new A()).a, unwrapNarrow(new B()).a, typeof returnExit);
if (Math.random() < 0) {
  needAExit(new B());
  needAAbort(new B());
  needAReallyExit(new B());
  needAImportedExit(new B());
  unwrapDirect(undefined);
  unwrapHelper(undefined);
  unwrapNarrow(undefined);
}

// `"exit"` listener still runs before exit
let exited = false;
process.on("exit", (code) => {
  exited = code === 0;
});
if (exited) console.log("exited");
process.exit(0);
