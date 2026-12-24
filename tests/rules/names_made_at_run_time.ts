// open: 8:34, 8:99, 8:143, 9:47, 9:59, 9:171, 11:70, 11:122, 12:27, 12:102, 13:47, 13:83, 13:193, 13:216, 15:27, 15:215, 17:44, 17:106, 17:118, 18:66, 18:141, 20:102, 20:294
// A name that is made as the program runs may be any that the object has, and what is stored under one may be read by any.
// (Each `o` is an object of its own.) A number is the name of no method.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(); let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : typeof x === "function" ? "f" : "."; }, named = (k: string): string => k + (out.length < 0 ? "?" : "");
{ const o: any = { x: a, y: b }, x: A = o[named("y")]; see(x); } { const o: any = { x: a, 1: a }, x: A = o[1 + out.length * 0]; see(x); const y: A = ({ m() { } } as any)[out.length]; see(y); }
{ const o: any = {}; o[named("x")] = b; const x: A = o.x, y: A = o.other; see(x); see(y); } { const o: any = { x: a }; o[out.length] = b; const x: A = o.x; see(x); const y: A = o[1]; see(y); }
// an instance has the methods and the accessors of its class there as well
class M { held: any = a; m(): any { return b; } get g(): any { const x: A = b; see(x); return a; } set s(v: any) { const x: A = v; see(x); } static t: any = b; static n(): any { return b; } }
{ const m: any = new M(), x: A = m[named("m")]; see(x); void m[named("g")]; m[named("s")] = b; const z: A = m.held; see(z); }
class Low extends M { } { const c: any = Low, x: A = c[named("t")]; see(x); const y: A = c[named("n")]; see(y); class Own { static p: any = a; } const q: any = "q"; (Own as any)[q] = b; const z: A = (Own as any).q, w: A = Own.p; see(z); see(w); }
// an array by a text, a text, numbers and a function
{ const xs: any = [a, b], x: A = xs[named("1")], n: any = xs[named("length")]; see(x); out += n; out += ("ab" as any)[named("length")] + (new Int8Array(2) as any)[named("length")]; const f: any = ((): void => { })[named("name") as "name"]; see(f); }
// an object is asked for its text, and that of a key runs once
{ const k: any = { toString(): any { const x: A = b; see(x); return "y"; } }, o: any = { x: a, [k]: b }, x: A = o.y, y: A = o[k]; see(x); see(y); }
{ const o: any = { x: a }, read: any = { toString(): any { const x: A = b; see(x); return "x"; } }, stored: any = { toString(): any { const x: A = b; see(x); return "z"; } }; out += typeof o[read]; o[stored] = 1; }
// what is deleted, and the names one by one
{ const o: any = { x: b, y: a }; out += delete o.x; delete o[named("y")]; for (const k in o) { const x: A = o[k]; see(x); } let k: any; for (k in { p: 1 }) out += k; for (a.a in { q: 1 }) out += a.a; for (const { length } in { rr: 1 } as any) out += length; delete o[{ toString(): any { const x: A = b; see(x); return "z"; } } as any]; }
console.log("", out);
