// open: 4:1
class T { n = 1; }
class L { #t: T | undefined = undefined; get t(): T | undefined { return this.#t; } set t(v: T | undefined) { this.#t = this.#t === undefined ? undefined : v; } }
function first(a: L): T { if (a.t === undefined) a.t = new T(); return a.t; }
first(new L());
