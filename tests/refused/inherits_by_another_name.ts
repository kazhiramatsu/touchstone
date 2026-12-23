// no rule: 8:1
// `node:sys` is `node:util` by an old name.
import { inherits } from "node:sys";
class A { a = 1; }
class B { b = 2; }
class C { m(): any { return new A(); } }
class D { m(): any { return new B(); } }
inherits(C as any, D as any);
const x: A = new C().m();
