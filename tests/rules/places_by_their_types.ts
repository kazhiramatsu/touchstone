// open: 8:7, 8:24, 10:25, 10:33, 12:15, 12:47, 13:41, 13:72, 14:20, 14:70, 16:14, 16:41, 16:41, 16:61, 16:96, 20:20, 25:23, 26:32, 27:13, 27:13
// Where the type of a place names its class by a detour, and where it is a class for one call only.
class A { a = "a"; }
class B { a = "b"; b = "b"; }
const wrong: any = new B();
// a generic's parameter is an A for this call; the class itself knows only its constraint
class Box<T extends { a: string }> { constructor(readonly item: T) { } }
const box = new Box<A>(new B());
const pass = <T>(x: T): T => x;
const passed: unknown = pass<A>(wrong);
// types that TypeScript has to work out
function kept(x: NoInfer<A>): string { return x.a; }
function indexed<T extends { item: A }>(x: T["item"]): string { return x.a; }
function chosen<T>(x: T extends string ? A : never): string { return x.a; }
// `this` by the type of where the function stands
class Host { run: (this: A) => string = function () { const view: { a: string } = this; return view.a; }; }
const host: any = new Host();
// a field that an interface of the class's name declares
class Merged { id = 0; }
interface Merged { item: A; }
const merged = new Merged();
merged.item = wrong;
// what a function gives, by the type of where it stands. Not asked is what its call gives: it only passes through an
// expression of the type, to a place that has another
const make: () => A = () => wrong;
const through: { a: string } = make();
console.log(box.item.a, passed === wrong, kept(wrong), indexed<{ item: A }>(wrong), chosen<string>(wrong), host.run(), merged.id, through.a);
