// open: 4:11, 5:11, 6:52, 6:59, 8:39, 8:52, 8:91, 8:107, 9:36, 9:70, 10:50, 10:63, 11:36, 12:40, 12:53, 13:54, 14:52, 16:11, 16:13, 17:79, 17:83
// Something new below an array, a function or a class: what is asked of it may be found up there, and what the program gives it is
// to be found in it, like in anything from outside. Below an object of the program's it is as exact as that.
class A { a = 1; }
class B { b = 2; static of: any = new B(); }
const see = (...xs: any[]): void => console.log(...xs.map((x) => (x instanceof A ? "A" : x instanceof B ? "B" : typeof x)));
const list: any[] = [new B()], f: any = Object.assign(() => 1, { of: new B() }), plain: any = { of: new B() };
{ const o: any = Object.create(list), x: A = o[0], n: B = o.length; o[1] = new A(); const y: A = list[0], z: B = o[1]; see(x, n, y, z); }
{ const o: any = Object.create(f), x: A = o.of; o.k = new B(); const y: A = o.k; see(x, y); }
{ const o: any = { __proto__: f, own: new B() }, x: A = o.of, y: A = o.own; see(x, y); }
{ const o: any = Object.create(B), x: A = o.of; see(x); }
{ const o: any = Object.create(plain), x: A = o.of, y: B = o.of; see(x, y); }
{ const o: any = { __proto__: plain, own: new B() }, x: B = o.of, y: B = o.own; see(x, y); }
{ const o: any = Object.create(new Uint8Array(2)), x: A = o.of; see(x); }
// (what stands above goes out with that)
class C { m(b: B): void { see(b); } }
{ const o: any = Object.create([new C()]), x: any = o[0]; if (x instanceof C) x.m(new A() as any); }
