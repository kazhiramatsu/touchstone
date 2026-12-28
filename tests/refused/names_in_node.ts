// no rule: 7:56, 8:64, 9:77, 10:30, 12:52, 13:66, 15:61
// An enum or a parameter property makes Node use a translation of its own (`--experimental-transform-types`). It gives an
// inner variable another name where an outer one has the same, and takes some uses of the inner one for the outer.
enum Kind { a, b }
class A { a: string = "a"; }
const item: any = new A(), made: any = item, own: any = item;
class Holder { constructor(readonly first: any = () => item, readonly item: any = () => first) { } }      // not the `first`
function pick(k: Kind): any { switch (k) { case Kind.a: return made(); default: function made(): any { return item; } } }
function test(k: any): any { switch (k) { default: const own: any = 1; case own: return own; } }          // not the last
for (const made of [item]) { made(); function made(): any { } }
for (const one of [item]) { alone(); function alone(): any { return one; } }                              // no other `alone`
function early(k: number): any { switch (k) { case Kind.b: return item; default: enum Kind { b = 2 } } }     // the outer `Kind`
function listed(k: number): any { switch (k) { case 1: return { [Kind.b]: item }; default: enum Kind { b = 2 } } }
// TypeScript opens no scope for the body of such a constructor: it writes the enum into the one outside
class Inner { constructor(readonly p: number, q?: number) { enum Kind { a = 2 } void Kind.a; void q; } }
console.log(new Holder().first(), pick(Kind.a), test(1), Kind.b, early(1), listed(1));
