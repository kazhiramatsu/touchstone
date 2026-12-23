// no rule: 5:1
// The first thing of a spread may be what `call` puts something on.
import { EventEmitter } from "node:events";
const most: any = EventEmitter.prototype.setMaxListeners;
most.call(...([Map, 5] as [any, any]));
