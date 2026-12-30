// as a library
// `R extends Ordered<R>` has no end: it is spelled up to where it begins again.
export interface Ordered<T> { before(other: T): boolean }
export class Box<T> { constructor(readonly v: T) {} }
export function first<R extends Ordered<R>>(a: R, b: R): Box<R> { return new Box(a.before(b) ? a : b); }
export function second<S extends Ordered<S>>(a: S, b: S): Box<S> { return new Box(b.before(a) ? b : a); }
