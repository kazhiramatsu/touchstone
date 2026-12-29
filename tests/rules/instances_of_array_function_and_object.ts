// Every array is an instance of `Array`, every function one of `Function`, and nothing that is no object is one of `Object`.
export {};
class A { k = 1; }
function size(x: number[] | string): number { if (x instanceof Array) return x.length + (x[0] ?? 0); return x.length; }
function got(x: (() => number) | string): number { return x instanceof Function ? x() : x.length; }
function name(x: string | undefined | A): string { return x instanceof Object ? x.k.toFixed() : x ?? ""; }
function none(x: string | (() => string) | string[]): string { return x instanceof Object ? "" : x; }
function either(x: string | number[] | (() => number)): number { if (x instanceof Array || x instanceof Function) return x.length; return x.length; }
const all: unknown = JSON.parse("[1]"), many: number = all instanceof Array ? all.length : 0;
console.log(size([1]), size("a"), got(() => 1), got("b"), name(undefined), name("d"), none("c"), none([]), either("a"), either([1]), either(() => 1), many);
