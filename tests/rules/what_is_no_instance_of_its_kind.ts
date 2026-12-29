// open: 5:7, 6:7, 7:7, 8:7, 9:13, 9:31
// The library's `Array.prototype` is an array and `Function.prototype` a function: they inherit from `Object.prototype` alone. That inherits from nothing, and so does what has no prototype.
export {};
const list: unknown = Array.prototype, call: unknown = Function.prototype, top: unknown = Object.prototype, by: unknown = Object.groupBy([1], () => "a");
const a: string = list instanceof Array ? "" : list as any;
const b: string = call instanceof Function ? "" : call as any;
const c: string = top instanceof Object ? "" : top as any;
const d: string = by instanceof Object ? "" : by as any;
console.log([a, b, c, d].map((x) => typeof x).join());
