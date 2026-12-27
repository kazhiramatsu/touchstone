// open: 14:1, 14:29, 14:70, 15:1, 15:35, 15:84, 16:1, 16:37, 17:1, 17:47, 17:143, 17:176, 19:1, 19:48, 19:121, 20:1, 20:42, 20:117, 22:1, 22:31, 22:149, 23:1, 28:1, 28:62, 28:67, 28:81, 28:81, 30:1, 30:127, 30:132, 30:146, 30:146, 32:29
// A getter and a setter of one name that are written together are one property, and whoever reads or copies it gets what the
// getter gives. What only a setter has reads as undefined, and that is so as well where something between the two has taken the getter's
// place, for the setter takes its place in turn.
class A { readonly n = 1; }
const a = new A(), kept: A[] = [];
const keep = (x: A): void => { kept.push(x); };
// both, in either order, and with others between them
function both(): A { const o = { get v(): A { return a; }, set v(x: A) { keep(x); } }; return o.v; }
function before(): A { const o = { set v(x: A) { keep(x); }, w: 1, get v(): A { return a; } }; return o.v; }
// and a copy has the value that the getter gave
function copied(): A { const o = { get c(): A { return a; }, set c(x: A) { keep(x); } }; const p = { ...o }; return p.c; }
// a setter alone
function alone(): A { const o = { set v(x: A) { keep(x); } }; return o.v; }
function aloneCopied(): A { const o = { set v(x: A) { keep(x); } }; const p = { ...o }; return p.v; }
function aloneAssigned(): A { const o = { set v(x: A) { keep(x); } }; const p: { v?: A } = {}; Object.assign(p, o); return p.v!; }
function aloneAtAnyName(k: string): A { const o: { [k: string]: A } = {}; Object.defineProperty(o, k, { set: keep, enumerable: true }); const p = Object.assign({}, o); return p[k]!; }
// something that is spread between the two, or stands under a name that is worked out
function spreadBetween(m: { v: A }): A { const o = { get v(): A { return a; }, ...m, set v(x: A) { keep(x); } }; return o.v; }
function workedOut(k: string): A { const o = { get v(): A { return a; }, [k]: a, set v(x: A) { keep(x); } }; return o.v; }
// one that is taken away afterwards
function without(): A { const o = { get v(): A { return a; }, set v(x: A) { keep(x); } }; Object.defineProperty(o, "v", { get: undefined }); return o.v; }
function deleted(): A { const o: { v?: A } = { get v(): A { return a; }, set v(x: A) { keep(x); } }; delete o.v; return o.v!; }
// of a class itself: a getter of its instances is no getter of its own (whether a copy has it at all is not known here)
class Both { static get u(): A { return a; } static set u(x: A) { keep(x); } }
class Apart { get u(): A { return a; } static set u(x: A) { keep(x); } }
function ofClass(): A { const c: object = Both; for (const x of Object.values({ ...c } as { [k: string]: A })) return x; return a; }
function ofItself(): A { const c: object = Apart; for (const x of Object.values({ ...c } as { [k: string]: A })) return x; return a; }
// and under a name that is worked out
function underAnyName(k: string): A { const o: { [k: string]: A } = { set [k](x: A) { keep(x); } }, c: object = o; for (const x of Object.values({ ...c } as { [k: string]: A })) return x; return a; }
const all = [both, before, copied, alone, aloneCopied, aloneAssigned, () => aloneAtAnyName("v"), () => spreadBetween({ v: a }), () => workedOut("v"), without, deleted, ofClass, ofItself, () => underAnyName("v".concat("w"))];
console.log(all.map((f) => (f() === undefined ? "nothing" : "an A")).join());
