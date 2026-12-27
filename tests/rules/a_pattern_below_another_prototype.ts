// open: 7:44, 7:60
// in part: 6:40, 7:7, 7:49
// Another prototype may say what the flags of a pattern are.
const show = (...xs: unknown[]): void => { for (const x of xs) console.log(typeof x); };
const re = /(a)?b/g as any, k: string = "fl" + "ags";
Object.setPrototypeOf(re, { __proto__: RegExp.prototype, [k]: "" });
const m = "b".match(re); if (m) for (const x of m) { const y: string = x; show(y); }
