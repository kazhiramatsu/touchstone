// open: 6:7, 11:7, 12:7
// A header is a text even when its name and value came from the program.
class A { a = 1; }
class Value { toString() { return "first"; } }
const record = new Headers({ x: new Value() } as any);
const x: A = record.get("x") as any;
const map = new Headers(new Map([[new class { toString() { return "y"; } }(), "second"]]) as any);
function* entries() { yield ["z", new class { toString() { return "third"; } }()]; }
const pairs = new Headers(entries() as any);
const get = Headers.prototype.get;
const y: A = get.call(map, new class { toString() { return "y"; } }() as any) as any;
const z: A = pairs.get("z") as any;
console.log(x, y, z, get.call(record, "missing"));
class Entries {
  [Symbol.iterator]() { return [["w", new class { toString() { return "fourth"; } }()]].values(); }
}
console.log(new Headers(new Entries() as any).get("w"));
// in part: 5:7, 6:14, 7:7, 9:7, 12:14, 17:13
