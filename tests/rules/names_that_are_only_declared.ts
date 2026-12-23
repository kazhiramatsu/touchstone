// open: 6:36
// A name that is only declared the environment has, by itself or on the global object, and it may have anything there.
declare var env: any;
class A { a = "a"; }
const g: any = globalThis, x: any = g.env; g.env = 1;
if (typeof x === "object") { const y: A = x; console.log(y); }
export { };
