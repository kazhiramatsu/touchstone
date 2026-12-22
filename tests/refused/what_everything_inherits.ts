// no rule: 6:1, 7:1, 8:1, 9:2, 10:6, 11:1, 12:1, 13:1, 14:1, 15:1, 16:1, 17:1, 18:1, 19:1, 20:1, 21:1, 22:79, 23:43
// Who asks what an object inherits from may have the prototype that every object has, or every array, every function, every
// error of the engine's: what is changed there is changed for all of them.
class A { a = 1; }
const all: any = Object.getPrototypeOf({ }), lists: any = Reflect.getPrototypeOf([]), at: number = Math.floor(0.5);
delete all.valueOf;
Reflect.deleteProperty(all, "toString");
all[at] = 5;
[all[1]] = [5];
for (all[2] of [5]) { }
Reflect.set(all, 0, 5);
lists.push(5);
lists.pop();
lists.unshift(5);
lists.shift();
lists.reverse();
lists.splice(0, 0, 5);
lists.fill(5);
lists.copyWithin(0, 1);
(Array.prototype.push as any).call(lists, 5);
({ } as any).__proto__[3] = 5;
try { (null as any).k; } catch (e) { const p: any = Object.getPrototypeOf(e); delete p.constructor; }
const above: any = Object.getPrototypeOf; above((): void => { })[at] = 5;
// (an array of the program's is no such thing)
const list: any[] = [1]; list.push(2); list[at] = 3; delete list[0]; console.log(list, new A());
