// open: 5:1, 5:28, 5:28, 5:49, 7:1, 12:35, 12:39, 13:46, 14:42, 16:46, 16:50, 17:50, 17:54, 18:61, 18:65, 19:46, 19:50, 19:78, 20:76, 20:80, 21:77, 22:3, 22:124, 22:128, 22:156, 24:124, 27:117, 27:125, 29:111, 31:113, 32:79, 32:83, 32:114
// tested: 13:46, 14:42, 31:113; open: 5:1, 5:28, 5:49, 7:1, 12:35, 12:39, 16:46, 16:50, 17:50, 17:54, 18:61, 18:65, 19:46, 19:50, 19:78, 20:76, 20:80, 21:77, 22:3, 22:124, 22:128, 22:156, 24:124, 27:117, 27:125, 29:111, 32:79, 32:83, 32:114
// A cast that is a test (--tested-casts) asks `instanceof`, which looks at prototypes alone: what inherits from a class's
// prototype and is no instance of it passes. Such a cast stays open, and says only what passes.
class A { a: string = "a"; m(): string { return this.a; } }
class Below extends A { below: string = "below"; }
class B { b: string = "b"; }
let out = "";
const said = (x: any): void => { out += typeof x.m === "function" ? `${x.m()} ` : "- "; };

// a class's prototype has that of the class above, but not its own
{ const p: any = Below.prototype, x = p as A; said(x); }
{ const p: any = Below.prototype; try { said(p as Below); } catch { out += "threw "; } }
{ const p: any = A.prototype; try { said(p as A); } catch { out += "threw "; } }
// what has been made with one, or given one
{ const o: any = Object.create(A.prototype), x = o as A; said(x); }
{ const o: any = Object.create(Below.prototype), x = o as A; said(x); }
{ const o: any = Object.create(Object.create(new Below())), x = o as Below; said(x); }
{ const o: any = { __proto__: A.prototype }, x = o as A; said(x); try { said(o as Below); } catch { out += "threw "; } }
{ const b: any = new B(); Object.setPrototypeOf(b, Below.prototype); const x = b as A; said(x); }
{ const a: any = new A(); Object.setPrototypeOf(a, B.prototype); try { said(a as A); } catch { out += "threw "; } }
{ class C { c: any = 1; } class D extends C { } const d: any = new D(); Object.setPrototypeOf(D.prototype, new A()); const x = d as A; said(x); try { said(d as C); } catch { out += "threw "; } }
// (what does not pass is not said of an open one)
{ const o: any = Object.create(A.prototype), all: any[] = [o, new B(), { a: 1 }, new A()]; for (const x of all) try { said(x as A); } catch { out += "threw "; } }
// (and what does not pass is kept from what comes after, by a test that is written there as well)
class Odd { odd: any = new B(); }
{ const o: any = Object.create(A.prototype), all: any[] = [o, new Odd()]; for (const x of all) try { const y: any = x as A, z: A = y.odd; said(z ?? y); } catch { out += "threw "; } }
// (what it inherits from is not followed: whatever has been given a prototype may pass, though this one never does)
{ const o: any = Object.create({ a: 1 }), all: any[] = [o, new B(), new A()]; for (const x of all) try { said(x as A); } catch { out += "threw "; } }
// where nothing passes that is none, the test does what it is for
{ const p: any = B.prototype, all: any[] = [p, new B(), { a: 1 }, new Below()]; for (const x of all) try { said(x as A); } catch { out += "threw "; } }
{ const get = <T>(k: any): T => k; const o: any = Object.create(A.prototype), x = get<A>(o); said(x); try { said(get<Below>(o)); } catch { out += "threw "; } }
console.log(out);
