// as a library
// `R extends Ordered<R>` has no end: it is spelled up to where it begins again. So a list of such, which makes one of itself for each `R`, is the same list each time.
export interface Ordered<T> { before(other: T): boolean }
export class List<T> { constructor(readonly v: T) {} ordered<R extends Ordered<R>>(f: (x: T) => R): List<R> { return new List(f(this.v)); } }
