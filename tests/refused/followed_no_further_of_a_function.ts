// no rule: 5:19
// So does what `new` makes of a function that has one for its `prototype`.
const p: any = new Proxy({} as any, { get: () => "trap" }), F: any = function (this: any): void { };
F.prototype = p;
const n: number = new F().x;
console.log(n);
