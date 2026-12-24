// open: 9:7, 10:7, 11:7, 14:44, 14:53, 16:7, 18:7, 19:27, 21:7, 22:7, 22:48, 22:50, 24:7, 25:7, 27:7, 30:7
// The receiver's own method need not be the one that runs.
class A { a = 1; }
class B { b = 2; }
class Other extends Map<any, any> { get() { return new A(); } }
const map = new Other(), b = new B();
const put = Map.prototype.set.bind(map, "k");
put(b);
const x: A = Map.prototype.get.call(map, "k");
const y: A = Reflect.apply(Map.prototype.get, map, ["k"]);
const z: A = Map.prototype.has.apply(map, ["k"]) as any;
const seen = new Set<any>();
Set.prototype.add.call(seen, b);
Set.prototype.forEach.call(seen, function (this: B, v: B) { console.log(this, v); }, b);
const values = Set.prototype.values;
const kept: A = values.call(seen).next().value;
const date = new Date(0);
const day: A = Date.prototype.setDate.call(date, { valueOf() { return 2; } } as any) as any;
const view = new DataView(new ArrayBuffer(8));
DataView.prototype.setUint8.call(view, 0, { valueOf() { return 1; } } as any);
const byte: A = DataView.prototype.getUint8.call(view, { valueOf() { return 0; } } as any) as any;
const error: A = Error.prototype.toString.call({ get name() { return { toString() { return "bad"; } }; } }) as any;
const bytes = new Uint8Array(2);
const doubled: A = Uint8Array.prototype.map.call(bytes, () => ({ valueOf() { return 3; } }) as any)[1] as any;
const time: A = Date.prototype.getTime.call(date) as any;
const has = Set.prototype.has;
const yn: A = has.call(seen, b) as any;
console.log(x, y, z, kept, day, byte, error, doubled, time, yn, map.get());
try { Map.prototype.set.call(new A(), "k", b); } catch (e) { console.log(e instanceof TypeError); }
const arbitrary = { valueOf() { return 1; }, toISOString() { return new B(); } };
console.log(Date.prototype.toJSON.call(arbitrary), Date.prototype.toGMTString.call(date));
// in part: 23:7, 24:20
