// open: 4:11, 7:14, 7:16, 13:81, 13:95, 16:66, 16:74, 17:90
// Where the program writes one of these names itself, the handler is told it for a store as well. What the handler has there comes
// out of the proxy.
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
