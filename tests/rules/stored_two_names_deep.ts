// What is stored in a property of a property is there when it is read next.
class Opt { c: string | undefined = undefined; }
class Holder {
  o = new Opt(); lists: Record<string, number[]> = {}; "a b": { d?: number } = {};
  set(): string { this.o.c = "x"; return this.o.c; }
  filled(): string { if (this.o.c === undefined) this.o.c = "x"; return this.o.c; }
  given(k: string): string { return this.o.c ??= k; }
  chosen(b: boolean): string { if (b) this.o.c = "a"; else this.o.c = "b"; return this.o.c; }
  add(k: string, v: number): void { if (!Array.isArray(this.lists[k])) this.lists[k] = []; this.lists[k].push(v); }
  start(k: string, v: number): number { this.lists[k] = [v]; return this.lists[k]!.length; }
  quoted(): number { this["a b"].d = 1; return this["a b"].d; }
}
const h = new Holder(); h.add(["l"].join(""), 1); h.add("m", 2);
console.log(h.set(), h.filled(), new Holder().filled(), new Holder().given("k"), h.chosen(true), h.start(["n"].join(""), 3), h.quoted());
type Of = { p: { c?: string } };
function plain(o: Of): string { o.p.c = "x"; return o.p.c; }
function beside(o: Of, q: { d?: string }): string { o.p.c = "x"; q.d = undefined; const n: string = o.p.c; return n; }
function another(o: Of, q: Of): string { o.p.c = "x"; q.p = {}; o.p.c = "y"; const n: string = o.p.c; return n; }
const says = (): string => "g";
function untouched(o: Of): string { o.p.c = says(); const n: string = o.p.c; return n; }
function turned(o: Of): number { let t = 0; for (let i = 0; i < 2; i++) { o.p.c = "x"; t += o.p.c.length; } return t; }
function renewed(o: { p: { c: any } }): string { if (typeof o.p.c !== "number") return ""; o.p = { c: "s" }; const n: string = o.p.c; return n; }
function handed(o: { p: { c: any } }, q: { c: any }): string { if (typeof o.p.c !== "number") return ""; o.p = q; const n: string = o.p.c; return n; }
console.log(renewed({ p: { c: 1 } }), handed({ p: { c: 1 } }, { c: "s" }));
console.log(plain({ p: {} }), beside({ p: {} }, {}), another({ p: {} }, { p: {} }), untouched({ p: {} }), turned({ p: {} }));
export {};
