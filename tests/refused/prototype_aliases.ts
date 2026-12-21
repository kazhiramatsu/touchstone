// no rule: 3:14, 4:1, 6:15, 7:1, 8:1, 9:11, 11:13, 12:11, 14:11, 15:1
// A name that gives away a prototype could be used to write it too.
const list = Array.prototype;
list.slice.call([]);
list.push(1);
const proto = Object.prototype;
proto.valueOf.call(1);
(proto as any).x = 2;
const p = Array.prototype;
const take = p.slice, another = { p };
console.log(take.call([]), another);
const q = Object.prototype;
delete (q as any).valueOf;
const r = Array.prototype;
r.map = null as any;
