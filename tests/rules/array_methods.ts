// open: 7:51, 7:52, 16:83, 17:41, 17:41, 17:41, 17:50
// What the array methods hand to their callbacks and give back.
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
let out = "";
const see = (p: any): void => { out += p ? String((p as A).a)[0] : "0"; };
// callbacks get the element, the index, the array, and thisArg
const list: any[] = [new B()];
list.forEach((_x, _i, all) => see(all[0]));
list.forEach(function (this: any) { see(this); }, new B());
list.map(function (this: any, x: any) { see(x); return this; }, new B()).forEach(see);
void list.reduce((acc, x) => { see(acc); see(x); return x; }, new B());
void list.reduceRight((acc, x) => { see(acc); return x; }, new B());
see(list.find(() => true)); see(list.findLast(() => true)); see(list.filter(() => true)[0]);
see(list.at(0)); see([...list][0]); see(list.concat(new B())[1]); see(list.concat([new B()])[1]); see(list.slice()[0]);
see(list.splice(0, 1, new A())[0]); see([1].fill(new B() as any)[0]); see(([new B()] as any).fill()[0]); see([new B()].reverse()[0]); see([new B()].toReversed()[0]);
[new B(), new B()].sort((x, y) => { see(x); see(y); return 0; }); see([new B()].sort()[0]); see([new B()].toSorted(() => 0)[0]);
see([1].reduce((): any => new B(), new A())); [1, 2].reduce((acc: any) => { see(acc); return new B(); }, new A());
const q: any[] = []; q.push(new B()); see(q.pop()); q.unshift(new B()); see(q.shift());
const holes: any[] = []; holes[3] = new B(); for (const x of holes) if (x) see(x);
for (const x of [new B()]) see(x);
let last: any; for (last of [new B()]) see(last); see(last);
console.log(out.length, out);
