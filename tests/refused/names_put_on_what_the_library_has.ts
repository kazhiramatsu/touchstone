// no rule: 5:1, 6:1, 7:1, 8:1, 9:1, 10:1
// And what all arrays or all objects inherit from may get something there as well, which is found in each of them then.
import { EventEmitter } from "node:events";
const up: any = Object.getPrototypeOf([]), most: any = EventEmitter.prototype.setMaxListeners;
EventEmitter.call(up);
EventEmitter.prototype.setMaxListeners.apply(Object.getPrototypeOf({}), [1]);
most.call(up, 1);
most.bind(up)(1);
Reflect.apply(most, up, [1]);
[1].forEach(most, up);
console.log(([1] as any)._events, ({} as any)._maxListeners);
