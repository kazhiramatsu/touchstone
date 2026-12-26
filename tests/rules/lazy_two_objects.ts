// open: 4:1, 4:95
class T { n = 1; }
class L { t: T | undefined = undefined; }
function first(a: L, b: L): T { if (a.t === undefined) a.t = new T(); b.t = undefined; return a.t as T; }
const one = new L();
first(one, new L()); first(one, one);
