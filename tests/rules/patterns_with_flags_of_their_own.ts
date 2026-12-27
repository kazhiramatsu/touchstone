// open: 8:44, 8:60, 10:47, 10:63, 12:43
// in part: 8:7, 8:49, 10:7, 10:52, 12:7, 12:55
// A pattern that has been given `flags` of its own, by a name that is made there, says itself whether it finds one match or all. And what a
// variable holds that is written again is not known by what stood there first.
const show = (...xs: unknown[]): void => { for (const x of xs) console.log(typeof x); };
const re = /(a)?b/g, other = /(a)?b/g, k: string = "fl" + "ags";
Object.defineProperty(re, k, { value: "" });
const m = "b".match(re); if (m) for (const x of m) { const y: string = x; show(y); }
Object.defineProperties(other, { flags: { value: "" } });
const n = "b".match(other); if (n) for (const x of n) { const y: string = x; show(y); }
let again = /(c)/; again = /(c)?b/;
const q = again.exec("b"); if (q) { const x: string = q[1]; show(x); }
