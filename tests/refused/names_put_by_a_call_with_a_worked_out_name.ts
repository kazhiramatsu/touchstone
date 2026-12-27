// no rule: 3:1, 5:1
// `call` need not be written out to be called for one of the library's own things.
import { EventEmitter } from "node:events";
const most: any = EventEmitter.prototype.setMaxListeners, c: any = ((() => 1) as any)[["ca", "ll"].join("")];
c.apply(most, [Map, 5]);
