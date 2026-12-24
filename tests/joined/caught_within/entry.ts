// open: lib.ts:5:10, entry.ts:12:7, entry.ts:12:30, entry.ts:13:13, entry.ts:13:51, entry.ts:20:27, entry.ts:20:49, entry.ts:23:7, entry.ts:24:13, entry.ts:25:7, entry.ts:26:13
// The name that a thing has in its own module is no free name everywhere: an inner variable, an enum's member, a global and
// a `var` that a statement hides can have it too.
import { A, B, one as two, N, last } from "./lib.ts";
import * as self from "./entry.ts";
import { y as hidden } from "./entry.ts";

// the module imports itself, and what a function has calls itself as the module's does
export const x: any = new B(), y: any = new B();
function g(x: any): any { void x; return self.x; }
function h(y: any): any { void y; return hidden; }
const first: A = g(new A()), second: A = h(new A());
console.log(first.a, (first as any) instanceof B, second.a, (second as any) instanceof B);

// an enum's member is a name within the enum
enum Kind { one = 1, next = 5 }
class C extends N { override kind: number = Kind.one; }
class D extends N { override kind: number = two; d: string = "d"; }
const n: any = new D();
if (n.kind === 2) { const c: C = n; console.log(c.kind, (c as any) instanceof D); }

// (a `var` belongs to its module wherever it stands, and the global of its name stays what it is for the others)
const map: A = new Map() as any;
console.log(map.a, map instanceof A, last instanceof B, typeof C);
const l: A = last as any;
console.log(l.a);
