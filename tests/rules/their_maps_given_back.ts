// open: 7:52, 7:52, 7:52, 8:64, 8:64, 8:64, 9:60, 9:60, 9:60, 10:73, 12:66, 12:66
// in part: 10:73, 11:30, 11:81
// as a library
// What came by one type is given back by another, that says something else of what is in it.
class A { v = 1n; } class B { w = "b"; }
let set: any, promise: any, map: any, object: any, weak: any, right: Map<string, A> | undefined;
export function set1(x: Set<A>): void { set = x; } export function set2(): Set<B> { return set; }
export function promise1(x: Promise<A>): void { promise = x; } export function promise2(): Promise<B> { return promise; }
export function map1(x: Map<string, A>): void { map = x; } export function map2(): ReadonlyMap<string, B> { return map; }
export function object1(x: { m: Map<string, A> }): void { object = x; } export function object2(): Map<string, B> { return object.m; }
export function object3(cb: (m: Map<string, B>) => void): void { if (object) cb(object.m); }
export function weak1(x: WeakMap<object, A>): void { weak = x; } export function weak2(): WeakMap<object, B> { return weak; }
export function right1(x: Map<string, A>): void { right = x; } export function right2(): ReadonlyMap<string, A> | undefined { return right; }
// nobody calls: 5:1, 5:21
