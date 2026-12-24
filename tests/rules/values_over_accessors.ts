// open: 10:23, 11:48, 14:23, 15:51, 18:23, 19:68, 23:23, 24:9, 26:49, 28:23, 30:9, 35:23, 36:53, 38:13, 38:48, 39:23, 40:69, 43:23, 44:102, 48:52, 48:64, 52:23, 53:23, 53:42, 137:5
// A value that is put on a prototype over an accessor takes its place: what is stored under the name afterwards the object gets
// as its own, and no setter is called. So it is with an accessor of a class above and with one of the library's, wherever the
// value came from and however its name was made.
class A { a = 1; }
class B { b = 2; }
const none = { value: undefined, writable: true, configurable: true };

class C { get k(): any { return undefined; } set k(_v: any) { } }
Object.defineProperty(C.prototype, "k", none);
{ const c: any = new C(); c.k = new B(); const x: A = c.k; console.log(x); }

class If { get k(): any { return undefined; } set k(_v: any) { } }
Object.defineProperty(If.prototype, "k", none);
{ const c: any = new If(); c.k ??= new B(); const x: A = c.k; console.log(x); }

class Parts { get k(): any { return undefined; } set k(_v: any) { } }
Object.defineProperty(Parts.prototype, "k", none);
{ const c: any = new Parts(); ({ k: c.k } = { k: new B() }); const x: A = c.k; console.log(x); }

class Above { get k(): any { return undefined; } set k(_v: any) { } }
class Below extends Above { constructor() { super(); this.k = new B(); } }
Object.defineProperty(Above.prototype, "k", none);
{ const x: A = new Below().k; console.log(x); }

class Over { get k(): any { return undefined; } set k(_v: any) { } }
class Under extends Over { }
Object.defineProperty(Over.prototype, "k", none);
(Under.prototype as any).k = new B();
{ const x: A = new Under().k; console.log(x); }

class First { get k(): any { return undefined; } set k(_v: any) { } }
class Second extends First { }
const name: string = ["", "k"].join("");
Object.defineProperty(Second.prototype, name, none);
{ const c: any = new Second(); c.k = new B(); const x: A = c.k; console.log(x); }

class Its { get k(): any { return undefined; } set k(_v: any) { } }
Object.defineProperty(Its.prototype, "k", none);
{ const o: any = Object.create(Its.prototype); o.k = new B(); const x: A = o.k; console.log(x); }

class Table extends Map<any, any> { }
Object.defineProperty(Table.prototype, "size", { value: 0, writable: true });
{ const t: any = new Table(); t.size = new B(); const v = t.size; if (typeof v === "object") { const x: A = v; console.log(x); } }

// where the accessor is still there, its setter gets it
class Still { got: any = new A(); get k(): any { return undefined; } set k(v: any) { this.got = v; } }
{ const c: any = new Still(); c.k = new B(); const x: A = c.k, y: A = c.got; console.log(x, y); }

// and an accessor that the program gives a prototype is one of its own: who copies the prototype asks it
class Given { }
Object.defineProperty(Given.prototype, "k", { get(): any { return new B(); }, enumerable: true });
{ const o: any = { ...Given.prototype }, x: A = o.k; console.log(x); }
