// open: 6:1
class T { n = 1; }
class L { t: T | undefined = undefined; }
const all: L[] = [];
function clear(): void { for (const l of all) l.t = undefined; }
function first(a: L): T { if (a.t === undefined) { a.t = new T(); clear(); } return a.t; }
const one = new L(); all.push(one); first(one);
