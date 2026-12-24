// open: 4:21, 4:44, 5:21, 5:44, 7:33, 7:34, 7:70, 7:71
// Where a tag's test came out false the object may still be of the class: it may not have its tag yet.
class P { id = 0; constructor() { this.made(); } made(): void { } }
class A extends P { readonly kind: string; a = "a"; constructor() { super(); this.kind = "a"; } made(): void { look(this); } }
class B extends P { readonly kind: string; b = "b"; constructor() { super(); this.kind = "b"; } }
let out = "";
function look(p: P): void { if ((p as A).kind !== "a") out += String((p as B).b); }
new A();
look(new B());
console.log(out);
