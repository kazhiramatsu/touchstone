// open: 6:1, 6:110, 8:1, 8:108, 10:1, 10:148
// And what runs as something is stored under such a name may change anything.
const h: any = { a: 1 };
const again = (): void => { h.a = 1; }, spoil = (): void => { h.a = "s"; };
class Setting { v: any = 0; set b(_x: any) { spoil(); } }
function stored(d: any, k: string): number { again(); if (typeof h.a !== "number") return 0; d[k] = 1; const x: number = h.a; return x; }
console.log(stored(new Setting(), ["b"].join("")), stored({}, ["c"].join("")));
function spelled(d: any, k: any): number { again(); if (typeof h.a !== "number") return 0; d[k] = 1; const x: number = h.a; return x; }
console.log(spelled({}, { toString() { spoil(); return "c"; } }));
function measured(d: any, k: string, v: any): number { again(); if (typeof h.a !== "number") return 0; try { d[k] = v; } catch { return 1; } const x: number = h.a; return x; }
console.log(measured([], ["length"].join(""), { valueOf() { spoil(); return 0; } }));
export {};
