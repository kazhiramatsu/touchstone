// open: 7:74, 8:40, 8:106, 11:67, 11:79
// A name that is made at run time and what reads all the values of an instance, whichever the search comes to first.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(); let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : "."; }, named = (k: string): string => k + (out.length < 0 ? "?" : "");
class Own { p: any = a; get q(): any { return a; } set q(v: any) { const x: A = v; see(x); } }
const read = (o: any): void => { const x: A = o.later; see(x); for (const v of Object.values(o)) { const y: A = v as any; see(y); } };
{ const o: any = new Own(); read(o); o[named("later")] = b; read(o); }
// a setter takes what is stored there, though the object may have it as a property of its own
{ const o: any = new Own(); o[named("other")] = a; o.q = b; const x: A = o.q, y: A = o.other; see(x); see(y); }
console.log("", out);
