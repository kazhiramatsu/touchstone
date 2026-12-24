interface L<T> { v: T; next?: L<T[]> }
const l: L<number> = { v: 1 };
console.log(l.v);
