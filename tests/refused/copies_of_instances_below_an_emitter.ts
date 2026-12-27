// no rule: 6:16
// An instance of a class below one of the library's has more itself than its fields, and `getOwnPropertyDescriptors` finds that.
import { EventEmitter } from "node:events";
class A { a = 1; }
class Source extends EventEmitter { more = new A(); }
const d: any = Object.create({}, Object.getOwnPropertyDescriptors(new Source()));
{ const x: A | string | undefined = d._eventsCount; console.log(x); }
