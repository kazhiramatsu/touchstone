// open: 12:1, 13:1
// What a test has let through is still there when an `accessor` has been read or stored: its two functions touch nothing but its own field.
class One { accessor one = 1; }
let v: string | undefined = "s";
function f(x: One): string { if (v === undefined) return ""; x.one = 2; return v; }
function g(x: One): string { if (v === undefined) return ""; const n: number = x.one; return n > 0 ? v : ""; }
console.log(f(new One()), g(new One())); v = undefined; console.log(f(new One()), g(new One()));
// but a class below may have written them
class Two { accessor two = 1; }
class Below extends Two { override get two(): number { w = undefined; return 1; } override set two(x: number) { w = x > 5 ? "t" : undefined; } }
let w: string | undefined = "s";
function h(x: Two): string { if (w === undefined) return ""; x.two = 2; return w as any; }
function i(x: Two): string { if (w === undefined) return ""; const n: number = x.two; return n > 0 ? w as any : ""; }
console.log(h(new Two()), i(new Two()), h(new Below())); w = "s"; console.log(i(new Below()));
export {};
// Node's own translation does otherwise: it does not know the word.
