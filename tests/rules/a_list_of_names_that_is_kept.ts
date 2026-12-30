// open: 4:49, 10:129, 11:102, 12:87, 12:104, 13:123, 14:128, 15:62, 15:83, 15:106, 15:111, 15:123, 16:115, 20:52, 20:109, 20:124
// The names of an object may be listed first and gone through later. Each is one of its own, if nothing else has been put into the list.
type D = { [k: string]: number };
const made = (): D => ({ b: 1, a: 2 }), show = (n: number): void => { console.log(n); };
const sorted = (o: D): void => { const ks = Object.keys(o); ks.sort(); if (ks.length > 1 && !ks.includes("c")) for (const k of ks) { const v: number = o[k]!; show(v); } };
const each = (o: D): void => { const ks = Object.keys(o).filter((k) => k !== "a"), more = ks.slice(); more.forEach((k) => { const v: number = o[k]!; show(v); }); show(ks[0]?.length ?? 0); };
const later = (o: D): (() => void) => { let ks = Object.keys(o); return () => ks.map((k) => k).length ? ks.forEach((k) => { const v: number = o[k]!; show(v); }) : undefined; };
sorted(made()); each(made()); later(made())();
// (what is put into the list is no name)
const handed = (o: D, more: (ks: string[]) => void): void => { const ks = Object.keys(o); more(ks); for (const k of ks) { const v: number = o[k]!; show(v); } };
const stored = (o: D): void => { const ks = Object.keys(o); ks[0] = "c"; for (const k of ks) { const v: number = o[k]!; show(v); } };
const longer = (o: D): void => { const ks = Object.keys(o); ks.length = 3; for (const k of ks) { const v: number = o[k]!; show(v); } };
const same = (o: D): void => { const ks = Object.keys(o), again = ks.sort(); again.push("c"); for (const k of ks) { const v: number = o[k]!; show(v); } };
const told = (o: D): void => { const ks = Object.keys(o); ks.some((k, i, all) => all.push(k + k)); for (const k of ks) { const v: number = o[k]!; show(v); } };
const under = (o: D, k: "push" | "unshift"): void => { const ks = Object.keys(o); ks[k]("c"); for (const k of ks) { const v: number = o[k]!; show(v); } };
const another = (o: D): void => { let ks = Object.keys(o); if (ks.length) ks = ["c"]; for (const k of ks) { const v: number = o[k]!; show(v); } };
handed(made(), (ks) => { ks.push("c"); }); stored(made()); longer(made()); same(made()); told(made()); under(made(), "push"); another(made());
// (a `var` is one for all rounds)
const all: (() => void)[] = [];
for (const o of [{ a: 1 }, { b: 2 }] as D[]) { var names = Object.keys(o); all.push(() => { for (const k of names) { const v: number = o[k]!; show(v); } }); }
for (const f of all) f();
