// open: 6:124, 7:172, 8:138, 9:146, 10:161
// A method that a collection has been given runs in the place of the library's, and may store what a test has looked at.
class A { a = 1; }
class B { b = 1; }
class S { e: any = new A(); }
{ const s = new S(), m: any = new Map([[1, 1]]); m.get = () => { s.e = new B(); }; if (s.e instanceof A) { m.get(1); const x: A = s.e; console.log(x); } }
{ const s = new S(), m: any = new Map([[1, 1]]), put = (o: any, f: any): void => { o.get = f; }; put(m, () => { s.e = new B(); }); if (s.e instanceof A) { m.get(1); const x: A = s.e; console.log(x); } }
{ const s = new S(), m = new Map([[1, 1]]); (m as any).get = () => { s.e = new B(); return 1; }; if (s.e instanceof A) { m.get(1); const x: A = s.e; console.log(x); } }
{ const s = new S(), m = new Set([1]); Object.assign(m, { has: () => { s.e = new B(); return true; } }); if (s.e instanceof A) { m.has(1); const x: A = s.e; console.log(x); } }
{ const s = new S(), m = new Set([1]), k = ["h", "as"].join(""); (m as any)[k] = () => { s.e = new B(); return true; }; if (s.e instanceof A) { m.has(1); const x: A = s.e; console.log(x); } }
