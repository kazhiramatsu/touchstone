// open: 10:1, 10:1, 10:93
// as a library
// `r.must()`, which `asserts this is Ok`: the method of the one class always throws, so what is behind the call is none of these. That of the third does not.
interface Must { must(): asserts this is Ok; mustToo(): asserts this is Ok }
class Ok implements Must { readonly value: number = 1; must(): asserts this is Ok {} mustToo(): asserts this is Ok {} }
class Err implements Must { readonly error: string = "a"; must(): asserts this is Ok { throw new Error(this.error); } mustToo(): asserts this is Ok { throw new Error(this.error); } }
class Lax implements Must { readonly error: string = "b"; must(): asserts this is Ok { throw new Error(this.error); } mustToo(): asserts this is Ok {} }
const pick = (n: number): Must => (n > 1 ? new Ok() : n > 0 ? new Err() : new Lax());
export function behind(n: number): number { const r: Must = pick(n); r.must(); return r.value; }
export function behindToo(n: number): number { const r: Must = pick(n); r.mustToo(); return r.value; }
export function ofTheirs(r: Must): number { r.must(); return r.value; }
behind(2);
behindToo(2);
behindToo(0);
