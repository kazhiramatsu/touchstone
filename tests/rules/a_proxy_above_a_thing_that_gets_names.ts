// open: 3:5, 4:78, 4:79, 5:1, 5:33, 5:37, 5:98, 5:109
// A proxy that something inherits from is asked before the thing gets a name, and sees what it has not got yet.
let kept = "";
const above = new Proxy({}, { set(_t, _k, _v, me: unknown): boolean { kept = (me as { b: string }).b; return true; } });
function made(): string { const o = { __proto__: above } as unknown as { a: string; b: string }; o.a = "a"; o.b = "b"; return kept; }
console.log(made());
export {};
