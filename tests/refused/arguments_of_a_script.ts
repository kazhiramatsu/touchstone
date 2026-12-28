// no rule: 3:63, 5:33, 6:47, 8:33, 9:31, 19:50
// In a script that may not be strict a parameter becomes what is stored in `arguments` under its number, and `callee` is the function.
function first(k: any): number { if (typeof k === "number") { arguments[0] = "b"; return k; } return 0; }
function handed(k: any): number { store(arguments); return k; }
function store(as: any): void { as[0] = "b"; }
function byAnArrow(k: any): number { (() => { arguments[0]++; })(); return k; }
function byWhatItCalls(k: any): number { arguments[0](); return k; }
function called(): any { return arguments.callee; }
function calledAnew(): void { (arguments as any).callee = 1; }
// (these are not one with them)
function without(): number { arguments[0] = "b"; return arguments.length; }
function another(k: any = 1): number { arguments[0] = "b"; return k; }
function more(k: any, ...ks: any[]): number { arguments[0] = "b"; return k + ks.length; }
function strict(k: any): number { "use strict"; arguments[0] = "b"; return k; }
// (and nothing is stored here)
function read(k: any): number { return arguments[0] + arguments.length + [...arguments].length + k; }
function inside(k: any): number { (function (): void { arguments[0] = "b"; })(); return k; }
for (const f of [first, handed, byAnArrow, called, calledAnew, without, another, more, strict, read, inside] as any[]) { const n: number = f(1); console.log(n); }
console.log(byWhatItCalls(function (this: any) { this[0] = 1; }));
