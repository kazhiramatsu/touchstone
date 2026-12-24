// open: 12:7, 13:7, 14:7, 137:5, 137:5, 137:5
// What an iterator that a class has written gives is shown as well, with the collections in that. (There is no `Set` here.)
class A { a: string = "a"; }
class B { b: string = "b"; }
const o: any = { i: new A(), j: new A(), k: new A(), l: new A() }, b: any = new B();
class I extends Map<any, any> { [Symbol.iterator](): any { o.i = b; return [[1, { of: new J() }], [new K(), 2]].values(); } }
class J extends Map<any, any> { [Symbol.iterator](): any { o.j = b; return [].values(); } }
class K extends Map<any, any> { [Symbol.iterator](): any { o.k = b; return [].values(); } }
class L { [Symbol.iterator](): any { o.l = b; return [].values(); } }
console.log("", new I([[1, 2]]));
console.log(new L());
const i: A = o.i; void i;
const j: A = o.j; void j;
const k: A = o.k; void k;
const l: A = o.l; void l;
console.log("", Object.keys(o).length);
