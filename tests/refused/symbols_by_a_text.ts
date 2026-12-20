// no rule: 6:21, 6:65, 8:9
// Whoever has a symbol has `Symbol`, by its `constructor`: the texts that name its symbols are followed there.
class A { a: string = "a"; }
const s: any = Symbol.for("mine"), k = "toPrimitive", all = ["x", "hasInstance"], ks: string[] = [];
for (const name of all) ks.push(name);
const one: any = { [s.constructor[k]]: () => 1 }, two: any = { [s["constructor"][ks[1]!]]: () => true };
const x: A = new A(); console.log(`${one}`, x.a, (x as any) instanceof two);
const { "hasInstance": hi } = s.constructor; class C { static [hi] = (): boolean => true; } console.log((x as any) instanceof C);
