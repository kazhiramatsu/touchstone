// open: 4:11, 8:48, 9:102, 10:42, 11:69, 11:151, 13:14, 13:16, 14:105, 14:109
// `Object.assign` stores, so a setter runs, where `{ ...o }` defines. (There is a setter in this program, so nobody knows
// which name each value has.)
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(); let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
class S { kept: any = a; set v(x: any) { const y: A = x; see(y); } }
{ const s: any = new S(), t: any = Object.assign(s, { v: b }, null, { w: a }); out += t === s; const x: A = s.w; see(x); }
{ const l: any = { set v(x: any) { const y: A = x; see(y); } }; Object.assign(l, { get v(): any { return b; } }); }
{ const o: any = Object.fromEntries(new Map([["x", a], ["y", b]])), x: A = o.y; see(x); const e: any = Object.fromEntries([[{ toString(): any { const y: A = b; see(y); return "k"; } }, a]] as any); see(e.k); }
// (a primitive is given back in a wrapper, with what it was to be given)
class Told { m(b: B): void { see(b); } }
{ const w: any = Object.assign(5 as any, { kept: new Told() }), x: any = w.kept; if (x instanceof Told) x.m(a); }
console.log("", out);
