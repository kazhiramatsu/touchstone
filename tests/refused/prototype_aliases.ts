// no rule: 3:14, 5:15, 7:11, 9:11, 11:11
// A name that gives away a prototype could be used to write it too.
const list = Array.prototype;
list.push(1);
const proto = Object.prototype;
(proto as any).x = 2;
const p = Array.prototype;
console.log({ p });
const q = Object.prototype;
delete (q as any).valueOf;
const r = Array.prototype;
r.map = null as any;
