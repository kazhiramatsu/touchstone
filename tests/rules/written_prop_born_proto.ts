// open: 7:3, 8:3, 15:1, 17:7
// Replacing `C.prototype.make` before `new C()` MUST disable `safeBornMethod` via `protoSafe()` rollback.
export {};
class A { readonly tag = "A"; }
let leaked: A | undefined = new A();
class C {
  readonly first: A;
  readonly later: A;
  constructor() {
    this.first = this.make();
    this.later = new A();
  }
  make(): A { return new A(); }
}
C.prototype.make = function (this: C): A { leaked = this.later; return new A(); };
new C();
const x: A = leaked!;
console.log(x);
