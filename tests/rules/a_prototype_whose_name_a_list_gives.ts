// open: 6:25
// Where the program lists the names of a function, one of them is `prototype`: what stands there is replaced by a name that nobody has written, and what `new` makes then has
// something else for what every object has.
const V: any = { hasOwnProperty(): any { return "no"; } }, F: any = function () {};
for (const k of Object.getOwnPropertyNames(F)) if (k.length === 9) F[k] = V;
const x: any = new F(), has: boolean = x.hasOwnProperty("k");
console.log(typeof has);
export {};
