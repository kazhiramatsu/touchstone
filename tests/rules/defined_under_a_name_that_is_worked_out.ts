// open: 5:174
// What is defined under a name that is worked out may stand where something else was found before.
interface O { dir?: string }
const a: O = {}, show = (x: unknown): void => { console.log(typeof x); }, name = ["d", "ir"].join("");
function f1(o: O): void { if (o.dir === undefined) return; Object.defineProperty(a, name, { value: undefined, configurable: true, writable: true, enumerable: true }); const s: string = o.dir; show(s); }
a.dir = "x"; f1(a);
