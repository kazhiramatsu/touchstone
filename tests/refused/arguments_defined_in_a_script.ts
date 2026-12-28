// no rule: 3:58
// What `Object.defineProperty` puts in `arguments` becomes a parameter's too in a script that may not be strict.
function defined(k: any): number { Object.defineProperty(arguments, "0", { value: "b" }); return k; }
function strict(k: any): number { "use strict"; Object.defineProperty(arguments, "0", { value: "b" }); return k; }
const n: number = defined(1) + strict(1);
console.log(n);
