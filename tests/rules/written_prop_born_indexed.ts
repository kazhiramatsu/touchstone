// open: 8:3, 9:3, 19:7
// Replacing `C[k].make` dynamically when `"prototype"` is unmade MUST trigger `mistaken()` `protoIndexed`
// and disable `safeBornMethod` so the observed unborn field stays open.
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
const k: string = JSON.parse('"prototype"');
(C as any)[k].make = function (this: C): A { leaked = this.later; return new A(); };
new C();
const x: A = leaked!;
console.log(x);
