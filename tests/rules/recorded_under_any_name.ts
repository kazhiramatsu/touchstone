// open: 
// What the comparison with Node must not trip over: the program's own names, and an object of its own with a `map`.
class A { a: number = 1; }
const $S: any = 1, $$S: number = 2, \u0024M: string = "m";
function $F(x: A): number { const $O = x.a, recorder = $S; return $O + recorder + $$S; }
console.log($F(new A()), $M);
// a function in parentheses has the name of its variable all the same, and so has one that is only stored there if need be
const one = (function () { }), two = (((x: any): any => x) as any); let three: any; three ??= () => 1; let four: any = 1; four &&= (() => 2);
console.log(one.name, two.name, three.name, four.name);
const keys: any = { ["m"]: () => 1, 1: () => 2, "a b": () => 3 }; class Keys { ["f"]: any = () => 4; 7: any = () => 5; plain: any = (() => 6); }
const held: any = new Keys(); console.log(keys.m.name, keys[1].name, keys["a b"].name, held.f.name, held[7].name, held.plain.name);
// of two members of one name the later is there, be it the library's
const twice: any = { m(): string { return "m"; }, ["m"]: ({} as any).toString, n: 1, n(): string { return "n"; } };
console.log(typeof twice.m, typeof ({} as any).toString, twice.n());
// (but a signature is nowhere, also behind the method)
class Signed { one(x: number): string; one(x: any): string { return String(x); } one(x: string): string; }
const signed: any = new Signed(); console.log(typeof signed.one, signed.one(1));
// what another object's method gives was not made by the array's
class Box { map(): unknown[] { return JSON.parse("[1, [2]]"); } slice(): any { return JSON.parse("[3]"); } }
const given: any = new Box().map(), list: any[] = [new A()];
for (const x of [list, new Box()] as any[]) console.log(x.slice().length, (x.map as any)((y: any) => y).length);
console.log(given[0], given[1][0], list.map((x) => x.a)[0], Object.keys({ z: 1 })[0]);
