// no rule: 9:1, 11:1, 13:1, 15:1, 16:1, 18:1, 25:1, 26:11, 27:1, 28:1
// `Reflect.set` with a receiver puts something under a name on that, and Node's constructors do so on their `this`, and their methods.
// Where nobody has written out how, a function of the library's does what any code may do, and such code is not taken to put a name on
// an array of numbers or one of the library's own things. So none of them has a rule where something from outside is called for one. (An
// array keeps what it is given.)
import { EventEmitter } from "node:events";
const list: any = [1], numbers: any = new Uint8Array(1), most: any = EventEmitter.prototype.setMaxListeners;
Reflect.set({}, "x", 1, list);
Reflect.set({}, "x", 1, numbers);
EventEmitter.call(list);
EventEmitter.prototype.setMaxListeners.apply(numbers, [1]);
EventEmitter.prototype.setMaxListeners.bind(list)(1);
EventEmitter.call(Map as any);
most.call(list, 1);
most.bind(numbers)(1);
Reflect.apply(most, Map, [1]);
[1].forEach(most, list);
most.call(...[{}, 1]);
most.apply(list, [1]);
Reflect.set({}, "x", 1, {});
class C { static k = 1; }
most.call(C, 1);
EventEmitter.call({} as any, list);
most.call({}, 1);
most.call(...([numbers, 1] as [any, any]));
const h = Function.prototype.call.bind(most); h(list, 5); h(Map, 5);
Function.prototype.call.call(most, numbers, 1);
(0, most.call).apply(most, [Map, 5]);
