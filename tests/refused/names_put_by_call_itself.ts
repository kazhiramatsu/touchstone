// no rule: 5:1
// So does the one that every function inherits.
import { EventEmitter } from "node:events";
const most: any = EventEmitter.prototype.setMaxListeners;
Function.prototype.call.apply(most, [Map, 5]);
