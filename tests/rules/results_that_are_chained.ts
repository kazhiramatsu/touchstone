// open:
// in part: 29:31, 29:34
// as a library
// Results as many packages have them, with more ways from one to the next than can all be told apart.
export type InferOk<R> = R extends Result<infer T, unknown> ? T : never;
export type InferErr<R> = R extends Result<unknown, infer E> ? E : never;
export type Result<T, E> = Ok<T, E> | Err<T, E>;
export class Ok<T, E> {
  constructor(readonly value: T) {}
  map<A>(f: (t: T) => A): Result<A, E> { return new Ok(f(this.value)); }
  mapErr<U>(_f: (e: E) => U): Result<T, U> { return new Ok(this.value); }
  andThen<R extends Result<unknown, unknown>>(f: (t: T) => R): Result<InferOk<R>, InferErr<R> | E>;
  andThen<U, F>(f: (t: T) => Result<U, F>): Result<U, E | F>;
  andThen(f: any): any { return f(this.value); }
  orElse<U, A>(_f: (e: E) => Result<U, A>): Result<U | T, A> { return new Ok(this.value); }
}
export class Err<T, E> {
  constructor(readonly error: E) {}
  map<A>(_f: (t: T) => A): Result<A, E> { return new Err(this.error); }
  mapErr<U>(f: (e: E) => U): Result<T, U> { return new Err(f(this.error)); }
  andThen<R extends Result<unknown, unknown>>(f: (t: T) => R): Result<InferOk<R>, InferErr<R> | E>;
  andThen<U, F>(f: (t: T) => Result<U, F>): Result<U, E | F>;
  andThen(_f: any): any { return new Err(this.error); }
  orElse<U, A>(f: (e: E) => Result<U, A>): Result<U | T, A> { return f(this.error); }
}
export const ok = <T, E = never>(value: T): Ok<T, E> => new Ok(value);
export const err = <T = never, E = unknown>(e: E): Err<T, E> => new Err(e);
export function combine<T, E>(all: readonly Result<T, E>[]): Result<T[], E> {
  let sofar: Result<T[], E> = ok([]);
  for (const one of all) sofar = sofar.andThen((xs) => one.map((x) => [...xs, x]));
  return sofar;
}
const both = combine([ok<number, string>(1), ok<number, string>(2)]).map((xs) => xs.length);
console.log(both instanceof Ok ? both.value : 0);
