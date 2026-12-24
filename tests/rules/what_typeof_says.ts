// open: 7:38, 8:40, 9:38, 12:37, 13:70, 14:73, 15:96, 18:82, 19:37, 20:79, 20:136, 22:79, 24:86, 25:66, 25:100
// What `typeof` says of a variable, whichever way it comes out. (The rules do not tell undefined from null.)
class A { a: string = "a"; }
class B { b: string = "b"; }
const fn = (): number => 1, all: any[] = [new A(), 1, "s", true, 10n, undefined, null, fn, B], some = (x: any, b: boolean): any => (b ? x : "s");
for (const x of all) {
  if (typeof x !== "object") { const y: A = x; void y; }                           // all but the A and null
  if (typeof x === "function") { const y: A = x; void y; }                         // the class and the function
  if (typeof x === "object") { const y: A = x; void y; }                           // the A, or null
}
const x1: any = some(new A(), true), x2: any = some(new A(), false);
if (typeof x1 === "string") { const y: A = x1; void y; } else { const y: A = x1; void y; }
if ("string" != typeof x1) { const y: A = x1; void y; } else { const y: A = x1; void y; }
if (!(typeof x1 == "string")) { const y: A = x1; void y; } else { const y: A = x1; void y; }
switch (typeof x1) { case "object": { const y: A = x1; void y; break; } case "string": { const y: A = x1; void y; } }
// (x2 is a string each time, and is looked at all the same)
if (typeof x2 == "function") { const y: A = x2; void y; }                          // never
const f1: any = some(fn, true); if (typeof f1 === "function") f1(); else { const y: A = f1; void y; }
if (typeof f1 !== "number") { const y: A = f1; void y; } else { const y: A = f1; void y; }
const n1: any = some(undefined, true); if (typeof n1 === "undefined") { const y: A = n1; void y; } if (typeof n1 !== "string") { const y: A = n1; void y; }
// what it was is known no longer once it is assigned; and other tests of what `typeof` gives say nothing
let z: any = new A(); if (typeof z === "object" && ((z = "s"), true)) { const y: A = z; void y; }
const t: any = typeof x1; if (t === "object") { } if (typeof x1 > "n") { }
const w: any = "object", v1: any = some(new A(), true); if (typeof v1 === w) { const y: A = v1; void y; }
const g1: any = some(1, true); if (typeof g1 > "object") { const y: A = g1; void y; } else { const y: A = g1; void y; }
export {};
