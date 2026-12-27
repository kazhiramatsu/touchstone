// open: 6:14, 13:1, 13:35, 13:99, 14:1, 16:1, 16:65, 16:134, 17:1, 17:70, 17:129, 18:1, 18:34, 18:165, 20:1, 20:35, 20:117, 20:122, 22:35
// A property that a descriptor gives a getter has no value besides, and one with a setter as well is one property. Undefined comes only from
// where there may be no getter: the descriptor has a setter alone, or its getter may be undefined.
const see = (x: string): void => { console.log(x); };
interface O { v: string; w?: string }
const make = (): O => ({ v: "x" });
class K { get v(): string { return "k"; } }
function getter(): string { const o = make(); Object.defineProperty(o, "v", { get() { return "a"; } }); return o.v; }
function both(): string { const o = make(); Object.defineProperty(o, "v", { get: () => "a", set: see }); return o.v; }
function ofAClass(): string { const o = new K(); Object.defineProperty(o, "v", { get: () => "a", set: see }); return o.v; }
function value(): string { const o = make(); Object.defineProperty(o, "v", { value: "b" }); return o.v; }
// a setter alone, on what had a value and on what had a getter from its class
function setter(): string { const o = make(); Object.defineProperty(o, "v", { set: see }); return o.v; }
function setterOfAClass(): string { const o = new K(); Object.defineProperty(o, "v", { set: see }); return o.v; }
// a getter that may be undefined, and one that is taken away again
function maybe(get: (() => string) | undefined): string { const o = make(); Object.defineProperty(o, "v", { get, set: see }); return o.v; }
function maybeAlone(get: (() => string) | undefined): string { const o = make(); Object.defineProperty(o, "v", { get }); return o.v; }
function taken(): string { const o = make(); Object.defineProperty(o, "v", { get: () => "a", set: see }); Object.defineProperty(o, "v", { get: undefined }); return o.v; }
// and a copy of what has a setter alone
function copied(): string { const o = make(); Object.defineProperty(o, "v", { set: see, enumerable: true }); return { ...o }.v; }
const all = [getter, both, ofAClass, value, setter, setterOfAClass, () => maybe(undefined), () => maybe(() => "a"), () => maybeAlone(undefined), taken, copied];
console.log(all.map((f) => typeof f()).join());
