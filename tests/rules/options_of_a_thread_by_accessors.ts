// open: 6:17, 6:47
// (the options of a thread may be an instance of a class, which is asked for them)
import { Worker } from "node:worker_threads";
class A { a = 1; }
class B { b = 2; }
class Options { get workerData(): any { const x: A = new B() as any; console.log(x); return 1; } }
new Worker(new URL("data:text/javascript,1"), new Options() as any);
