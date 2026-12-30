// open: 6:25
// A class may have a field with the name `prototype`, and what `Object.assign` copies from its instance to a function is what `new` makes inherit from.
class P { prototype: any = { hasOwnProperty(): any { return "no"; } }; }
const F: any = function () {};
Object.assign(F, new P());
const x: any = new F(), has: boolean = x.hasOwnProperty("k");
console.log(typeof has);
export {};
