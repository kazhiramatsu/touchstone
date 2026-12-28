// no rule: 4:22, 5:22, 6:23
// What changes the prototype of a thing, or what any thing has, is looked for by its name in the library, and has no rule by another that the program gives it.
const { setPrototypeOf, defineProperty } = Object, { deleteProperty } = Reflect;
{ const o: any = {}; setPrototypeOf(o, { a: "s" }); const n: undefined = o.a; console.log(n); }
{ const o: any = {}; defineProperty(o, "a", { value: "s" }); const n: undefined = o.a; console.log(n); }
{ const o = { a: 1 }; deleteProperty(o, "a"); const n: number = o.a; console.log(n); }
