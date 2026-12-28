// `switch (true)` goes to the first case that is true, and each says what an `if` would say, behind the others that were not.
class A { k = 1; }
function f(x: string | number | null | A): number { switch (true) { case x === null: return 0; case typeof x === "string": return x.length; case x instanceof A && x.k > 0: return x.k; case typeof x === "number": return x; default: return x.k; } }
function g(x: { s?: string }): string { switch (false) { case x.s !== undefined: return ""; default: return x.s; } }
const isText = (x: unknown): x is string => typeof x === "string";
function h(x: unknown): string { switch (true) { case isText(x): return x; case Array.isArray(x): return String(x.length); case true: return "?"; } return ""; }
// a constant keeps the answer
function kept(x: string | null): string { const no = x === null; switch (true) { case no: return ""; } return x!; }
function over(x: A | null): number { switch (true) { case x === null: return 0; case x!.k === 1: return x!.k; } return x!.k; }
// and the same is compared
function same(x: string | undefined): string { if ((x === undefined) === true) return ""; return x!; }
function other(x: string | undefined): string { if (false === (x !== undefined)) return ""; return x!; }
function not(x: string | undefined): string { if (isText(x) !== true) return ""; return x; }
console.log(f("a"), f(1), f(null), f(new A()), g({}), g({ s: "x" }), h(1), h("a"), h([1]), kept(null), kept("k"), over(null), over(new A()), same("x"), other("y"), other(undefined), not("n"), not(undefined));
export {};
