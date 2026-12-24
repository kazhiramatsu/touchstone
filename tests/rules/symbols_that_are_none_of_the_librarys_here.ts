// open: 6:7, 7:15, 8:6, 10:9, 12:9, 14:11, 15:62
// A variable with the name of one of the library's symbols is one like any other; a symbol that Node does not have is undefined; and
// `Symbol.species` in a literal is a symbol like one that the program makes.
class A { a = 1; } class B { b = 2; } class C { c = 3; } class D { d = 4; } class E { e = 5; }
declare global { interface SymbolConstructor { readonly nowhere: symbol; } }
const species: { v: A } = { v: new B() as any };
function show(unscopables: A): void { console.log(unscopables); }
show(species.v);
const at: any = Symbol.nowhere ?? "at", by: any = { [at]: new C() };
{ const x: D = by.at; console.log(x, Symbol.nowhere === undefined); }
const odd: any = { [Symbol.species]: new D() };
{ const x: E = Object.getOwnPropertyDescriptor(odd, Symbol.species)!.value; console.log(x); }
// What a function that nobody has read has for `prototype` is something from outside, by whatever name.
class F { f = 6; } class G { g = 7; }
{ const p: any = WeakRef.prototype; p.extra = new F(); const x: G = (new WeakRef({}) as any).extra; console.log(x); }
// in part: 12:16
