// open: 5:25
// A text that the program writes out has the name `prototype` in it, and JSON gives that name.
const V: any = { hasOwnProperty(): any { return "no"; } }, F: any = function () {};
F[JSON.parse('"prototype"')] = V;
const x: any = new F(), has: boolean = x.hasOwnProperty("k");
console.log(typeof has);
export {};
