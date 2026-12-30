// open: 4:15, 9:65, 10:38, 10:86, 11:63, 11:140, 12:117, 13:130
// A name that is taken out of the list of an object's names is one of its own, or there is none: an index may be past the end, and nothing need be found.
type D = { [k: string]: number };
const show = (n: number): void => { console.log(n); };
const first = (o: D): void => { const k: string | undefined = Object.keys(o)[0]; if (k !== undefined) { const v: number = o[k]!; show(v); } };
const found = (o: D): void => { const k = Object.keys(o).find((k) => k > "a"); if (k === undefined) return; const v: number = o[k]!; show(v); };
const all = (o: D): void => { const ks = Object.keys(o); for (let i = 0; i < ks.length; i++) { const v: number = o[ks[i]!]!; show(v); } };
first({ b: 1 }); found({ a: 1, b: 2 }); all({ a: 1, b: 2 });
const past = (o: D): void => { const ks = Object.keys(o); const v: number = o[ks[5]!]!; show(v); };
const none = (o: D): void => { const k = Object.keys(o).find((k) => k > "x")!; const v: number = o[k]!; show(v); };
const told = (o: D): void => { const k = Object.keys(o).find((k, i, all) => { all[1] = "c"; return i > 0; }); if (k !== undefined) { const v: number = o[k]!; show(v); } };
const other = (o: D, p: D): void => { const k: string | undefined = Object.keys(o)[0]; if (k !== undefined) { const v: number = p[k]!; show(v); } };
const again = (o: D): void => { let k: string | undefined = Object.keys(o)[0]; if (o["a"]) k = "c"; if (k !== undefined) { const v: number = o[k]!; show(v); } };
past({ a: 1 }); none({ a: 1 }); told({ a: 1, b: 2 }); other({ a: 1 }, { b: 2 }); again({ a: 1 });
