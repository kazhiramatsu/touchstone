// `K in x` is asked for the name that the constant has.
const K = "a";
type U = { a: string; c: 1 } | { b: number };
function f(x: U): number { return K in x ? x.c : x.b; }
function g(x: U): string { if (K in x) return x.a; return ""; }
console.log(f({ a: "", c: 1 }) + f({ b: 2 }), g({ a: "x", c: 1 }), g({ b: 3 }));
export {};
