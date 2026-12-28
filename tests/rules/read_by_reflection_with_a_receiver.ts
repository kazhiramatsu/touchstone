// open: 5:11, 6:31, 11:26, 11:40, 12:23, 13:7, 13:29
// `Reflect.get` with a receiver gives what is there like any other way to read it, one of the library's own things too. In the trap of a
// proxy the names are the program's: `filter` asks an array for its `constructor`.
class A { a = 1; }
class B { b = 2; }
const list: any = Reflect.get([1], "constructor", {}), map: any = Reflect.get(new Map(), "constructor", {});
list.prototype.k = new B();
map.prototype.k = new B();
const given: any = [{}, "constructor", {}], all: any = (Reflect.get as any)(...given);
all.prototype.k = new B();
const p: any = new Proxy([1, 2], { get(t, k, r) { const v = Reflect.get(t, k, r); if (k === "constructor") v.prototype.k = new B(); return v; } });
console.log(p.filter((x: number) => x > 1));
const x: A = ([] as any).k, y: A = (new Map() as any).k; console.log(x, y);
