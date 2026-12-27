// open: 5:93, 6:104, 7:104
// Who has the function that deletes may delete anything.
class A { a = 1; }
const show = (x: unknown): void => { console.log(typeof x); }, less: any = Reflect.deleteProperty;
{ const o: any = { toString: new A() }; for (const k of Object.keys(o)) { less(o, k); const v: A = o[k]; show(v); } }
{ const o: any = { toString: new A() }; for (const k of Object.keys(o)) { less.call(null, o, k); const v: A = o[k]; show(v); } }
{ const o: any = { toString: new A() }; for (const k of Object.keys(o)) { less.bind(null, o)(k); const v: A = o[k]; show(v); } }
