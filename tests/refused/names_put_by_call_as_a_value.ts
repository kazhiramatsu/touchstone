// no rule: 5:1
// `call` as a value calls what it is called for, for one of the library's own things.
import { EventEmitter } from "node:events";
const most: any = EventEmitter.prototype.setMaxListeners;
(0, most.call).apply(most, [Map, 5]);
