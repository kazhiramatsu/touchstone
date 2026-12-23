// no rule: 7:1
// What is put on `EventEmitter` stands under `Worker` too, which extends it.
import { EventEmitter } from "node:events";
import { Worker } from "node:worker_threads";
class A { a = 1; }
class B { b = 2; }
(EventEmitter as any).k = new B();
const x: any = (Worker as any).k;
if (x instanceof B) { const y: A = x as any; console.log(y); }
