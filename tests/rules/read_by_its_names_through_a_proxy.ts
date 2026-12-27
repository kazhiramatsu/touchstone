// open: 3:11, 5:28, 5:103
// A proxy lists what it says and gives what it says.
class A { a = 1; }
const show = (x: unknown): void => { console.log(typeof x); };
{ const o: any = new Proxy({ p: new A() }, { get: () => 1 }); for (const k of Object.keys(o)) { const v: A = o[k]; show(v); } }
