// open: 4:62, 5:59, 6:61, 7:74, 8:74, 9:79, 10:83, 11:64, 12:74
// A method of the library's that is called for something by its path, `Map.prototype.set.call(m, ...)`, changes that as `m.set(...)` does.
const m = new Map<string, number>([["a", 1]]), s = new Set<string>(["a"]), b = new ArrayBuffer(1, { maxByteLength: 8 });
if (m.size === 1) { Map.prototype.set.call(m, "b", 2); const x: 1 = m.size; console.log(x); }
if (s.size === 1) { Set.prototype.add.call(s, "b"); const x: 1 = s.size; console.log(x); }
if (s.size === 2) { Set.prototype.clear.apply(s, []); const x: 2 = s.size; console.log(x); }
if (m.size === 2) { Reflect.apply(Map.prototype.delete, m, ["b"]); const x: 2 = m.size; console.log(x); }
if (b.byteLength === 1) { ArrayBuffer.prototype.resize.call(b, 4); const x: 1 = b.byteLength; console.log(x); }
const put = Map.prototype.set; if (m.size === 1) { put.call(m, "c", 2); const x: 1 = m.size; console.log(x); }
const bound = Map.prototype.set.bind(m); if (m.size === 2) { bound("d", 2); const x: 2 = m.size; console.log(x); }
if (s.size === 0) { ["b"].forEach(Set.prototype.add, s); const x: 0 = s.size; console.log(x); }
const o: any = { put }; if (m.size === 3) { o.put.call(m, "e", 2); const x: 3 = m.size; console.log(x); }
// (what only asks changes nothing)
if (m.size === 4) { console.log(Map.prototype.get.call(m, "a"), Map.prototype.has.call(m, "a")); const x: 4 = m.size; console.log(x); }
