// open: 11:45, 12:32, 13:13, 13:50, 14:60, 15:45, 16:32, 17:13, 17:50, 18:60, 19:49, 20:54, 21:59, 23:66, 24:55, 25:51, 26:53, 26:67, 26:134, 28:80, 29:71, 30:47, 32:49, 33:49, 34:83, 35:82, 36:16, 37:137
// No text that a program makes spells `constructor` or `prototype`: that is taken for granted. But the library lists the names that
// a thing has: where the program has put something there itself, or a class's prototype has it from the beginning on, the name is
// among them.
class A { a = 1; m(): number { return this.a; } }
class B { b = 2; }
class Of { of: any = new B(); }
const of: any = new Of(), named: any = { x: 1, constructor: 1 }, plain: any = { x: 1, y: 2 }, seen: any[] = [];
const see = (x: any): void => { seen.push(typeof x === "function" ? x.name : typeof x); };
// (what nobody has given such a name is asked for none)
for (const k of Object.keys(plain)) { const v: B = of[k]; see(v); }
for (const k in plain) { const v: B = of[k]; see(v); }
for (const [k] of Object.entries(plain)) { const v: B = of[k]; see(v); }
for (const k of Object.getOwnPropertyNames(plain)) { const v: B = of[k]; see(v); }
for (const k of Object.keys(named)) { const v: B = of[k]; see(v); }
for (const k in named) { const v: B = of[k]; see(v); }
for (const [k] of Object.entries(named)) { const v: B = of[k]; see(v); }
for (const k of Object.getOwnPropertyNames(named)) { const v: B = of[k]; see(v); }
for (const k of Reflect.ownKeys(named)) { const v: B = of[k]; see(v); }
JSON.stringify(named, (k: string, v: any) => { const x: B = of[k]; see(x); return v; });
JSON.stringify({ constructor: { toJSON(k: string) { const x: B = of[k]; see(x); return k; } } });
// what has it from the beginning on is listed only where all are
for (const k of Object.getOwnPropertyNames(A.prototype)) { const v: B = (A.prototype as any)[k]; see(v); }
for (const k of Reflect.ownKeys(A.prototype)) { const v: B = (A.prototype as any)[k]; see(v); }
for (const k of Object.keys(A.prototype)) { const v: B = (A.prototype as any)[k]; see(v); }
{ const all: any = Object.getOwnPropertyDescriptors(A.prototype), v: B = all.constructor.value; see(v); for (const k in all) { const w: B = all[k].value; see(w); } }
// an accessor is there too, and what is above the object `for..in` goes through as well
for (const k of Object.keys({ get constructor(): any { return 1; } })) { const v: B = of[k]; see(v); }
for (const k of Object.keys({ set constructor(_: any) { } })) { const v: B = of[k]; see(v); }
for (const k in Object.create(named)) { const v: B = of[k]; see(v); }
// the names go on with what stands there
{ const o: any = Object.assign(new A(), named), v: A = o.constructor; see(v); }
{ const o: any = Object.assign(new A(), plain), v: B = o.constructor; see(v); }
{ const o: any = Object.defineProperties(new A(), { constructor: { value: 5 } }), v: B = o.constructor; see(v); }
{ const o: any = Object.create(A.prototype, { constructor: { value: "text" } }), v: B = o.constructor; see(v); }
class Told { m(b: B): void { see(b); } }
{ const o: any = Object.create(A.prototype, { constructor: { value: new Told() } }), x: any = o.constructor; if (x instanceof Told) x.m(new A() as any); }
console.log(seen.join(" "));
