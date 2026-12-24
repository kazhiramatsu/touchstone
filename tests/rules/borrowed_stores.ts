// open: 4:11, 13:7, 14:7, 17:7, 18:7, 21:7, 23:7, 24:7, 24:18, 27:7, 28:7, 29:7, 33:7
// A borrowed store can call both setters, create a property, move a value or coerce it in a view.
class A { a = 1; }
class B { b = 2; }
let stored: any, count: any;
class Target {
  get length() { return 0; }
  set length(n: number) { count = n; }
  set 0(x: any) { stored = x; }
}
const push = Array.prototype.push;
push.call(new Target(), new B());
const index: A = stored;
const size: A = count;
const empty: any = {};
push.apply(empty, [new B()]);
const made: A = empty[0];
const length: A = empty.length;
const more: any = { 0: new A(), 1: new B(), length: 2 };
const reverse = Array.prototype.reverse;
const same = reverse.call(more);
const splice = Array.prototype.splice.bind(more, 0, 1);
const old: A = splice(new B())[0];
const moved: A = same[0];
const list: any = { 0: new A(), length: 1 };
Array.prototype.fill.call(list, new B());
const filled: A = list[0];
const identity = Array.prototype.sort.call(new B());
const kept: A = identity as any;
const bytes = new Uint8Array(2);
Array.prototype.fill.call(bytes, new class { valueOf() { return 4; } }());
console.log(index, size, made, length, old, moved, filled, kept, bytes[1]);
const order = { length: 2, 0: { toString() { return "x"; } }, 1: { toString() { return "y"; } } };
Array.prototype.sort.call(order);
Array.prototype.sort.call(order, (x: any, y: any) => ({ valueOf() { console.log(x === y); return 1; } }) as any);
console.log(Array.prototype.pop.call(more), Array.prototype.shift.call(more), Array.prototype.unshift.call(more, new B()));
// in part: 30:7, 32:66
