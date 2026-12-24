// open: 5:29, 9:14, 9:31, 10:17
// Every A is made with an `f` of its own, but one of them loses it, by a name that is worked out: then what the prototype has is found.
class B { b = 1; hi(): number { return this.b; } }
class C { c = 1; hi(): number { return this.c; } }
class A { f: any = new B(); take(): B { return this.f; } }
(A.prototype as any).f = new C();
function lose(o: any, k: string): void { delete o[k]; }
const a = new A(); lose(a, ["f"].join(""));
const see = (x: B): number => x.hi();
console.log(see(a.take()));
export {};
