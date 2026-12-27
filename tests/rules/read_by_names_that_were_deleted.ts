// open: 3:11, 5:100, 6:100, 7:123, 10:127, 11:241, 12:79, 12:79, 12:116, 14:80
// What the program deletes something of has it no more when it is read by the name that was listed: what all objects inherit is found then.
class A { a = 1; }
const show = (x: unknown): void => { console.log(typeof x); };
{ const o: any = { toString: new A() }; for (const k of Object.keys(o)) { delete o.toString; const v: A = o[k]; show(v); } }
{ const o: any = { valueOf: new A() }, q = o; for (const k of Object.keys(o)) { delete q[k]; const v: A = o[k]; show(v); } }
{ const o: any = { p: new A(), toString: new A() }; for (const k of Object.keys(o)) { Reflect.deleteProperty(o, k); const v: A = o[k]; show(v); } }
// and nothing else
{ const o: any = { p: new A() }; for (const k of Object.keys(o)) { const v: A = o[k]; show(v); } }
{ const o: any = { p: new A(), get q() { delete o.r; return new A(); }, r: new A() }; for (const k of Object.keys(o)) { const v: A = o[k]; show(v); } }
{ const o: any = { toString: new A() }, puts = function (this: any, q: string, v: any): any { if (q === "a") this.b = o; return q === "toString" ? undefined : v; }; for (const k of Object.keys(o)) { JSON.parse('{"a":1,"b":2}', puts); const v: A = o[k]; show(v); } }
{ const o: any = { 0: new A(), length: 1 }; for (const k of Object.keys(o)) { Array.prototype.shift.call(o); const v: A = o[k]; show(v); break; } }
class C { toString: any = new A(); }
{ const o: any = new C(); for (const k of Object.keys(o)) { delete o[k]; const v: A = o[k]; show(v); } }
