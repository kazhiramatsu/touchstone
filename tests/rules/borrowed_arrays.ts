// open: 10:7, 11:7, 12:7, 13:7, 13:47, 15:7, 16:7, 17:44, 17:54, 18:7, 19:7, 21:7, 22:7, 24:7, 25:7, 28:7, 35:49
// An index and even the length that tells whether to ask for it may run the program.
class A { a = 1; }
class B { b = 2; }
class Source {
  get length() { return { valueOf() { return 2; } }; }
  get 0() { return new B(); }
  get 1() { return new B(); }
}
const first: A = Array.prototype.slice.call(new Source())[0];
const second: A = Array.prototype.map.call(new Source(), (v: any) => v)[0];
const third: A = Array.prototype.filter.call(new Source(), () => true)[0];
const folded: A = Array.prototype.reduce.call({ 0: new B(), length: 1 }, () => new A());
const xs = [new B()];
const fourth: A = Array.prototype.slice.apply(xs, [0])[0];
const last: A = Array.prototype.at.call(xs, -1);
const bound = Array.prototype.map.bind(xs, function (this: B) { return this; });
const that: A = bound(new B())[0];
const string: A = Array.prototype.map.call("x", (x: any) => x)[0];
const callback = (_x: any, _i: number, a: any) => a;
const wrapper: A = Array.prototype.map.call("x", callback)[0];
const source: A = Reflect.apply(Array.prototype.map, new Source(), [callback])[0];
const joined = Array.prototype.concat.call(new B(), [new B()]);
const left: A = joined[0];
const right: A = joined[1];
const values = Array.prototype.values;
const it = values.call(new Source());
const item: A = it.next().value;
console.log(first, second, third, folded, fourth, last, that, string, typeof wrapper, source, left, right, item);
console.log(Array.prototype.join.call(new Source(), { toString() { return "-"; } } as any));
console.log(Array.prototype.slice.call(function (x: any, y: any) { return x + y; }).length);
console.log(Array.prototype.entries.call(new Source()).next().value);
console.log(Array.prototype.slice.call(JSON.parse("[1,2]")), Array.prototype.map.call(123, callback));
console.log(Array.prototype.reduceRight.call(new Source(), (r: any, _v: any, _i: number, a: any) => a, new A()));
console.log(Array.prototype.toLocaleString.call({ 0: new class { toLocaleString() { return "a"; } }(), length: 1 }));
console.log(Array.prototype.concat.call({ key: new A() })[0]);
