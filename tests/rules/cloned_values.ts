// open: 6:7, 7:7, 9:7, 12:7, 14:7, 14:14, 15:7, 15:14, 16:79, 17:7, 18:13, 18:90, 19:33, 20:7, 21:13, 21:25, 21:37, 21:50
// Neither the class nor a method of the original is there in the copy. Sharing and cycles remain.
class A { a = 1; }
class B { b = 2; }
const a = new A(), f = structuredClone;
const plain: A = structuredClone(a);
const byName: A = f(a);
const o: any = { a, get more() { return [new A()]; } }; o.self = o;
const part: A = structuredClone(o).self.more[0];
const pair: any = structuredClone({ first: a, second: a });
pair.first.x = new B();
const alias: A = pair.second.x;
const map = structuredClone(new Map([[a, a]])), set = structuredClone(new Set([a]));
const v: A = map.get(a)!;
const w: A = [...set][0]!;
const day = structuredClone(new Date(0)), view = structuredClone(new DataView(new ArrayBuffer(8)));
const buffer = new ArrayBuffer(8);
console.log(structuredClone(buffer, { get transfer() { return [buffer]; } }).byteLength, buffer.byteLength);
console.log(plain instanceof A, byName.a, part, alias, v, w, [...map.keys()], day.getTime(), view.byteLength);
const nested = structuredClone({ map: new Map([[a, a]]), set: new Set([a]), date: new Date(0) });
console.log(nested.map, nested.set, nested.date, f(new Map([[a, a]])).size);
console.log(structuredClone([a, [a]]), structuredClone(4n));
// in part: 15:18, 18:39, 19:66
