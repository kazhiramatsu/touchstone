// open: 4:7, 5:14, 5:20, 5:72, 5:90
// as a library
// `window` has the whole language in it, which does what no type tells of. So it is not taken for what is declared of that.
const own = { n: "a" };
export const all = (): string => { window.Object.assign(own as object, { n: 5 }); return own.n; };
