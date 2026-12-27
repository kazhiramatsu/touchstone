// open: 5:92
// Code from outside that has the object may delete what was listed.
class A { a = 1; }
const show = (x: unknown): void => { console.log(typeof x); }, theirs: any = (globalThis as any).somebody ?? ((o: any): void => { delete o.toString; });
{ const o: any = { toString: new A() }; for (const k of Object.keys(o)) { theirs(o); const v: A = o[k]; show(v); } }
