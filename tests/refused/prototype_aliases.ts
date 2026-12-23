// no rule: 4:1, 6:1, 10:1, 12:1
// A name for a prototype is as good as the prototype to put something there, and looking at it is nothing.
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
