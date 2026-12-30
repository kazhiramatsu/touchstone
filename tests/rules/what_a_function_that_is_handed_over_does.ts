// open: 4:15, 17:111, 20:117, 43:110, 46:113, 49:123, 53:99, 53:112, 60:102, 65:17, 66:112, 69:103, 73:112, 77:15
// What is called may be a function that was handed over, or that stands in a field, a list, a table or a map. What those do that come there is all
// that happens, unless something else stands there.
const show = (x: string): void => { if (x === undefined) console.log("nothing"); };
let seen = 0;
const log: string[] = [], counting = (): boolean => { seen++; log.push("a"); return true; };

const fresh = (): string[] => ["a", "b", "c"];
function each(xs: string[], f: (x: string) => boolean): void { for (let i = 0; i < xs.length; i++) if (f("x")) { const a: string = xs[i]; show(a); } }
each(fresh(), () => true); each(fresh(), counting); each(fresh(), (x) => x.length > 0);
function inner(xs: string[], f: () => boolean): void { for (let i = 0; i < xs.length; i++) if (outer(f)) { const a: string = xs[i]; show(a); } }
function outer(f: () => boolean): boolean { return [1].some(() => f()); }
inner(fresh(), counting);

// the same with one that shortens the list
const cut = fresh(), cutting = (): boolean => { cut.pop(); cut.pop(); return true; };
function eachCut(xs: string[], f: () => boolean): void { for (let i = 0; i < xs.length; i++) if (f()) { const a: string = xs[i]; show(a); } }
eachCut(cut, counting); eachCut(cut, cutting);
const cut2 = fresh(), cutting2 = (): boolean => { cut2.pop(); cut2.pop(); return true; };
function innerCut(xs: string[], f: () => boolean): void { for (let i = 0; i < xs.length; i++) if (outer(f)) { const a: string = xs[i]; show(a); } }
innerCut(cut2, cutting2);

// in a field, in a list, in a table, in a map, given by a function
class Says { constructor(readonly says: () => boolean) { } tells(): boolean { return this.says(); } }
function told(xs: string[], by: Says): void { for (let i = 0; i < xs.length; i++) if (by.says() && by.tells()) { const a: string = xs[i]; show(a); } }
told(fresh(), new Says(counting));
const rules = [counting, () => seen > 0]; rules.push(() => true);
function ruled(xs: string[], k: number): void { for (let i = 0; i < xs.length; i++) if (rules[k]()) { const a: string = xs[i]; show(a); } }
ruled(fresh(), 1);
const table: Record<string, () => boolean> = { yes: () => true, count: counting };
function looked(xs: string[], k: string): void { for (let i = 0; i < xs.length; i++) if (table[k]()) { const a: string = xs[i]; show(a); } }
looked(fresh(), "yes");
const handlers = new Map([["yes", counting]]); handlers.set("no", () => false);
function handled(xs: string[], k: string): void { for (let i = 0; i < xs.length; i++) if (handlers.get(k)?.()) { const a: string = xs[i]; show(a); } }
handled(fresh(), "yes");
const giving = (k: number): () => boolean => k ? counting : () => true;
function given(xs: string[]): void { for (let i = 0; i < xs.length; i++) if (giving(i)()) { const a: string = xs[i]; show(a); } }
given(fresh());

// and there another has been put
const cut3 = fresh(), cutting3 = (): boolean => { cut3.pop(); cut3.pop(); return true; };
class Said { constructor(public says: () => boolean) { } tells(): boolean { return this.says(); } }
function toldCut(xs: string[], by: Said): void { for (let i = 0; i < xs.length; i++) if (by.tells()) { const a: string = xs[i]; show(a); } }
const said = new Said(counting); said.says = cutting3; toldCut(cut3, said);
const cut4 = fresh(), rules4 = [counting]; rules4.push(() => { cut4.pop(); cut4.pop(); return true; });
function ruledCut(xs: string[], k: number): void { for (let i = 0; i < xs.length; i++) if (rules4[k]()) { const a: string = xs[i]; show(a); } }
ruledCut(cut4, 1);
const cut5 = fresh(), handlers5 = new Map([["yes", counting]]); handlers5.set("no", () => { cut5.pop(); cut5.pop(); return true; });
function handledCut(xs: string[], k: string): void { for (let i = 0; i < xs.length; i++) if (handlers5.get(k)!()) { const a: string = xs[i]; show(a); } }
handledCut(cut5, "no");
// (what is made of a function by the library is not one that is seen to come there)
const cut6 = fresh(), cutting6 = cut6.splice.bind(cut6, 0, 2) as unknown as () => boolean;
function boundCut(xs: string[], f: () => boolean): void { for (let i = 0; i < xs.length; i++) if (f()) { const a: string = xs[i]; show(a); } }
boundCut(cut6, cutting6);
// (what a class has lost is what the one above it has)
const cut7 = fresh();
class Above { static asks(): boolean { cut7.pop(); cut7.pop(); return true; } }
class Below extends Above { static override asks = counting; }
delete (Below as { asks?: unknown }).asks;
function lostCut(xs: string[]): void { for (let i = 0; i < xs.length; i++) if (Below.asks()) { const a: string = xs[i]; show(a); } }
lostCut(cut7);

// it comes by a way that nobody follows, and stands there all the same
const cut8 = fresh(), cutting8 = (): boolean => { cut8.pop(); cut8.pop(); return true; };
class Listens { readonly says: () => boolean; constructor(...all: (() => boolean)[]) { this.says = all[0]; } }
function restCut(xs: string[], by: Listens): void { for (let i = 0; i < xs.length; i++) if (by.says()) { const a: string = xs[i]; show(a); } }
restCut(cut8, new Listens(cutting8));
const cut9 = fresh(), pairs = [[counting], [(): boolean => { cut9.pop(); cut9.pop(); return true; }]];
function pairCut(xs: string[]): void { for (let i = 0; i < xs.length; i++) if (pairs[1][0]()) { const a: string = xs[i]; show(a); } }
pairCut(cut9);
// (one alone comes there, and it shortens the list)
const cut10 = fresh(), cutting10 = (): boolean => { cut10.pop(); cut10.pop(); return true; };
function aloneCut(xs: string[], f: () => boolean): void { for (let i = 0; i < xs.length; i++) if (f()) { const a: string = xs[i]; show(a); } }
aloneCut(cut10, cutting10);

// a method taken out of its class, one that calls what it is handed, and one in the place of which another has been put
class Tells { told(): boolean { return true; } run(f: () => boolean): boolean { return f(); } }
const tells = new Tells(), other = new Tells(), out = tells.told; other.told = counting;
function method(xs: string[]): void { for (let i = 0; i < xs.length; i++) if (out() && tells.run(counting)) { const a: string = xs[i]; show(a); } }
method(fresh());
function put(xs: string[]): void { for (let i = 0; i < xs.length; i++) if (other.told()) { const a: string = xs[i]; show(a); } }
put(fresh());
// (what stands under the same name in something else is not called)
const cut11 = fresh(), shortens = { does: (): boolean => { cut11.pop(); return true; } }; shortens.does();
class Asks { constructor(readonly does: () => boolean) { } answers(): boolean { return this.does(); } }
class Knows { answers(): boolean { return true; } }
function asked(xs: string[], by: Asks | Knows): void { for (let i = 0; i < xs.length; i++) if (by.answers()) { const a: string = xs[i]; show(a); } }
asked(cut11, new Asks(counting)); asked(cut11, new Knows());

// a method whose name nobody knows, of a text or a list: that of a text changes nothing
const some: any = seen > 99 ? ["a"] : "a";
function named(xs: string[], k: string): void { for (let i = 0; i < xs.length; i++) if (some[k]()) { const a: string = xs[i]; show(a); } }
named(fresh(), "trim");
export {};
