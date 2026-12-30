// open:
// as a library
// Results, as many packages have them. By `U | T` callers may hand over whatever they like where a list is asked for elsewhere, and what they
// store in a list of their own does not get to somebody of whom nothing is known.
export type Result<T, E> = Ok<T, E> | Err<T, E>;
export class Ok<T, E> {
  constructor(readonly value: T) {}
  map<A>(f: (t: T) => A): Result<A, E> { return new Ok(f(this.value)); }
  andThen<U, F>(f: (t: T) => Result<U, F>): Result<U, E | F> { return f(this.value); }
  orElse<U, A>(_f: (e: E) => Result<U, A>): Result<U | T, A> { return new Ok(this.value); }
}
export class Err<T, E> {
  constructor(readonly error: E) {}
  map<A>(_f: (t: T) => A): Result<A, E> { return new Err(this.error); }
  andThen<U, F>(_f: (t: T) => Result<U, F>): Result<U, E | F> { return new Err(this.error); }
  orElse<U, A>(f: (e: E) => Result<U, A>): Result<U | T, A> { return f(this.error); }
}
export function combine<T, E>(all: readonly Result<T, E>[]): Result<T[], E> {
  const none: T[] = [];
  let sofar: Result<T[], E> = new Ok(none);
  for (const one of all) sofar = sofar.andThen((xs) => one.map((x) => [...xs, x]));
  return sofar;
}
const both = combine([new Ok<number, string>(1), new Ok<number, string>(2)]);
console.log(both instanceof Ok ? both.value.length : 0);
