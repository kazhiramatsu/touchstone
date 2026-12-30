// open: 9:1, 9:40, 9:73
// as a library
// `Pair<U>` says nothing of the T of the function that it stands in: there are two of them.
export class Box<T> { constructor(readonly v: T) {} }
function pairs<T>(x: T) { type Pair<U> = { v: T; u: U }; return <U>(u: U): Box<Pair<U>> => new Box<Pair<U>>({ v: x, u }); }
const numbers = pairs(1), texts = pairs("s");
export function number<R>(r: R) { return numbers(r); }
export function text<R>(r: R) { return texts(r); }
export function wrong<R>(r: R) { const x: ReturnType<typeof texts<R>> = numbers(r) as any; return x; }
