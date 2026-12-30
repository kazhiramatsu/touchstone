// as a library
// `r.isErr()`, which says `this is Err`: of each of the two classes the method says always the same, so the other one is none.
class Ok<T, E> {
  readonly value: T;
  constructor(x: T) { this.value = x; }
  isOk(): this is Ok<T, E> { return true; }
  isErr(): this is Err<T, E> { return false; }
}
class Err<T, E> {
  readonly error: E;
  constructor(x: E) { this.error = x; }
  isOk(): this is Ok<T, E> { return false; }
  isErr(): this is Err<T, E> { return true; }
}
type Result<T, E> = Ok<T, E> | Err<T, E>;
export const ok = <T, E = never>(x: T): Result<T, E> => new Ok(x);
export const err = <E, T = never>(x: E): Result<T, E> => new Err(x);
export const shown = (r: Result<number, string>): string => { if (r.isErr()) return r.error; return String(r.value + 1); };
export const counted = (r: Result<number, string>): number => (r.isOk() ? r.value : r.error.length);
export const passedOn = <T, U, E>(r: Result<T, E>, f: (x: T) => U): Result<U, E> => (r.isOk() ? ok(f(r.value)) : err(r.error));
export const all = [shown(ok(1)), shown(err("a")), counted(ok(1)), counted(err("abc")), counted(passedOn(ok<number, string>(1), (x) => x + 1))];
