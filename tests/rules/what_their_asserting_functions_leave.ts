// open: 13:106, 14:103, 16:122, 17:1, 17:1, 17:93, 17:94
// as a library
// After a call of a function of a caller's that `asserts x is T`, or `asserts x`, it is so. (What it says by a type without that is not.)
interface Big { readonly big: true; readonly by: number }
type Check = (x: unknown) => asserts x is Big;
type Holds = (x: unknown, why?: string) => asserts x;
interface Checks { big(x: unknown): asserts x is Big; holds(x: unknown): asserts x }
export function afterIt(x: unknown, check: Check): number { check(x); return x.by; }
export function byAMethod(x: { a: Big | string }, by: Checks): number { by.big(x.a); return x.a.by; }
export function holding(x: { a?: string }, holds: Holds): number { holds(x.a, "a"); return x.a.length; }
export function aTest(x: { a?: string | number }, holds: Holds): number { holds(typeof x.a === "string"); return x.a.length; }
export function aTestByAMethod(x: { a?: string | number }, by: Checks): number { by.holds(typeof x.a === "string"); return x.a.length; }
export function saysNothing(x: { a?: string }, holds: (x: unknown) => void): number { holds(x.a); return x.a!.length; }
export function saysAnother(x: { a?: string; b?: string }, holds: Holds): number { holds(x.b); return x.a!.length; }
const lax: Holds = () => {};
export function theirsOrOurs(x: { a?: string }, by?: Holds): number { const holds: Holds = by ?? lax; holds(x.a); return x.a.length; }
export function onlyAsked(x: unknown, is: (x: unknown) => x is Big): number { is(x); return (x as Big).by; }
