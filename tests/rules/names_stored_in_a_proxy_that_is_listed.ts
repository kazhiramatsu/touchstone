// open: 3:11, 6:14, 6:16, 12:81, 12:95, 15:66, 15:74, 16:90
// The same as `names_stored_in_a_proxy`, where a proxy goes further than anybody follows it: each of them is something from outside then.
class A { a = 1; }
class B { b = 2; }
class Of { of: any = new B(); }
class Told { m(b: B): void { see(b); } }
class Table { of: any = 1; }
class Hidden { h = 3; }
const of: any = new Of(), hidden: any = Hidden, table: any = new Table(), seen: any[] = [];
const see = (x: any): void => { seen.push(typeof x === "function" ? x.name : typeof x); };
table.constructor = new Told();
const stores: any = new Proxy({} as any, { set(_: any, k: any): boolean { const v: B = of[k], w: B = hidden[k]; see(v); see(w); return true; } });
stores.constructor = 1; stores.prototype = 1;
const reads: any = new Proxy({} as any, { get(_: any, k: any): any { return table[k]; } });
const found: any = reads.constructor; if (found instanceof Told) found.m(new A() as any);
console.log("constructor" in new Proxy({} as any, { has(_: any, k: any): boolean { const v: B = of[k]; see(v); return false; } }), seen.join(" "));
Object.keys(stores);
