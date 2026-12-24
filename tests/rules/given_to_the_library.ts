// open: 4:11, 5:11, 8:67, 9:13, 15:50, 15:85, 17:14, 18:15, 19:7, 20:13, 23:50, 23:85, 28:67, 29:82, 32:17, 32:47, 32:82, 32:100
// Things of the program's go to functions of the library and Node that keep them, or ask them for more than is known here.
import { Worker } from "node:worker_threads";
class A { a: string = "a"; }
class B { b: string = "b"; }

// the wrapper of a primitive has what it is given
const wrapped: any = Object.assign("abc" as any, { x: new B() }), x1: A = wrapped.x;
console.log(x1.a);

// a timer keeps what its function is to be called with
const timer: any = setTimeout(() => { }, 1, new B()), soon: any = setImmediate((_: any) => { }, new B());
console.log(timer._timerArgs[0] instanceof B, soon._argv[0] instanceof B);
// and one that is taken back is read and written
clearImmediate({ get _onImmediate(): any { const x: A = new B() as any; console.log(x.a); return undefined; } } as any);
const next: any = {}, queued: any = { _onTimeout: 1, _idleNext: next, _idlePrev: new B() };
clearTimeout(queued);
clearInterval(new A() as any);
const x2: A = next._idlePrev;
console.log(x2.a);

// bytes may come from what an object says it is
console.log(Buffer.from({ valueOf(): any { const x: A = new B() as any; console.log(x.a); return "text"; } } as any).length);
class Size { static get name(): any { return "S"; } }
try { Buffer.alloc(new Size() as any); } catch { }

// a listener may be told of another one
process.on("newListener" as any, ((_name: any, f: any) => { const x: A = f; console.log(typeof x); }) as any);
process.on(["new", "Listener"].join("") as any, ((_name: any, f: any) => { const x: A = f; console.log(typeof x); }) as any);

// the options of a thread and of a message may have getters in their class
class Options { get workerData(): any { const x: A = new B() as any; console.log(x.a); return 1; } get transfer(): any { return []; } }
const w = new Worker(new URL("data:text/javascript,1"), new Options() as any);
w.postMessage(1, new Options() as any);
