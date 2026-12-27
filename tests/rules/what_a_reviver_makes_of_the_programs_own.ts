// open: 4:11, 5:11, 8:87, 9:89, 10:84, 11:114, 12:9, 12:70, 12:141, 12:148, 16:185
// What the function makes of a value `JSON.parse` stores where the value stood, and where it makes undefined of it the property is taken away: also in
// a thing of the program's that the function has put there.
class A { a = 1; }
class B { b = 1; }
const show = (x: unknown): void => { console.log(x instanceof A); };
const puts = (it: unknown, made: unknown) => function (this: any, k: string, v: any): any { if (k === "a") this.b = it; return k === "n" || k === "0" ? made : v; };
{ const o: any = { n: new A() }; JSON.parse('{"a":1,"b":2}', puts(o, new B())); const x: A = o.n; show(x); }
{ const o: any = { n: new A() }; JSON.parse('{"a":1,"b":2}', puts(o, undefined)); const x: A = o.n; show(x); }
{ const xs: any = [new A()]; JSON.parse('{"a":1,"b":2}', puts(xs, new B())); const x: A = xs[0]; show(x); }
{ const c: any = { n: new A() }; if (c.n !== undefined) { JSON.parse('{"a":1,"b":2}', puts(c, undefined)); const x: A = c.n; show(x); } }
{ const c: { n?: A } = { n: new A() }; const parse = JSON.parse; if (c.n !== undefined) { parse('{"a":1,"b":2}', puts(c, undefined)); const x: A = c.n; show(x); } }
// (what is taken away is looked for in what it inherits from)
class C { m(): any { return new B(); } }
class D extends C { m(): any { return new A(); } }
{ const p: any = D.prototype; Object.defineProperty(p, "m", { enumerable: true }); JSON.parse('{"a":1,"b":2}', function (k, v) { if (k === "a") this.b = p; return undefined; }); const x: A = new D().m(); show(x); }
// and without a function it changes nothing
{ const c: { n?: A } = { n: new A() }; if (c.n !== undefined) { JSON.parse('{"a":1,"b":2}'); const x: A = c.n; show(x); } }
export {};
