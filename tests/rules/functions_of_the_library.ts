// open: 4:11, 5:11, 5:28, 5:52, 8:9, 8:17, 8:25, 8:34, 8:41, 8:97, 9:31, 9:41, 9:124, 9:144, 10:24, 10:40, 10:99, 11:76, 11:76, 11:84, 13:63, 13:187, 15:51, 15:142
// The library's functions as values: they do what they do when they are called by their names, and a class has what it has. (As the
// program puts something on the wrapper of a primitive, which is something from outside, any of them may have something there too.)
class A { a: string = "a"; }
class B { b: string = "b"; toString(): any { const x: A = this as any; see(x); return "b"; } }
const a: any = new A(), b: any = new B(); let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
{ const texts = [b].map(String), x: A = texts[0] as any; see(x); const f: any = Object.entries, y: A = f({ z: b })[0][1]; see(y); out += f === Object.entries; }
{ const xs = [b, 0, a].filter(Boolean), x: A = xs[0]; see(x); const g: any = { keys: Object.keys, freeze: Object.freeze }, y: A = g.freeze(b), z: A = g.keys(g); see(y); void z; out += typeof g.keys.name + g.keys.other; }
{ const D: any = Date, x: A = D.now(), y: A = D.parse("x"); void x; void y; const E: any = Error, z: A = E.stackTraceLimit; void z; out += typeof E.captureStackTrace; }
{ const p: any = Number.parseInt; out += p === parseInt; out += p("12") + ([1].map(Math.abs) as any)[0]; }
// each argument that a spread hands over
{ const args: any[] = [[1], function (this: any): any { const x: A = this; see(x); return 1; }, b]; (Array.from as any)(...args); process.nextTick(...([(x: any, y: any): void => { const z: A = y; void z; }, a, b] as [any, any, any])); }
// a primitive that is given properties comes back in a wrapper, and what comes from outside is asked by the name alone
{ const w: any = Object.assign("ab" as any, { }), x: A = w; out += typeof x; const r: any = JSON.parse("[1, 2]").slice(1); out += new RegExp(r).source; setTimeout(() => { }, 0, r); }
console.log("", out);
// in part: 15:131
