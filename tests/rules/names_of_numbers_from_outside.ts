// open: 4:11, 9:6, 10:6, 12:61, 13:75, 15:37, 16:6
// What code from outside has put on an array of numbers, under a name or a symbol, is among all that it has.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const puts: any = new Function("xs", "b", "xs.wrong = b; xs[undefined] = b; xs[Symbol.for('it')] = b; return xs;");
const ns: any = new Uint8Array(2), none: any = undefined, it: any = Symbol.for("it"), clean: any = {};
puts(ns, new B());
used(ns[it]);
used(ns[none]);
const copied: any = { ...ns };
for (const x of Object.values(copied) as any[]) if (x) used(x);
for (const [k, x] of Object.entries(ns) as any[]) if (k === "wrong") used(x);
const given: any = Object.assign(clean, ns);
if (typeof given === "object") used(given.wrong);
used(copied.wrong);
// (its numbers are numbers for all that)
console.log([...ns].length, ns[0] + 1, [...ns].join());
