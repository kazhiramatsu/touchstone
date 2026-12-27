// open: 7:79, 8:77, 10:134
// as a library
// While something of theirs is called, whoever calls the module may call what it exports, though they were never given it.
const v: { x?: string } = { x: "a" }; export const w: { x?: string } = { x: "a" };
export function clear(): void { v.x = undefined; }
const call = (f: () => void): void => { f(); };
export function method(c: { cb(): void }): number { if (v.x) { c.cb(); return v.x.length; } return 0; }
export function what(c: { cb(): void }): number { if (w.x) { c.cb(); return w.x.length; } return 0; }
// (nothing is called in between)
export class K { x?: string = "a"; clear(): void { this.x = undefined; } m(c: { cb(): void }): number { if (this.x) { c.cb(); return this.x.length; } return 0; } n(): number { const s = this.x; call(() => 0); return s ? s.length : 0; } }
export function nobody(c: { cb(): void }): number { c.cb(); if (v.x) { call(() => 0); return v.x.length; } return 0; }
// (the program itself hands over nothing that calls back)
const k = new K(), none = { cb(): void {} }; console.log(method(none), what(none), nobody(none), k.m(none), k.n());
