// open: 6:19, 11:9, 11:27, 11:47, 12:9, 13:9, 14:9, 15:9, 16:9, 17:9, 19:9, 20:9, 21:9, 21:34, 22:9, 23:43, 23:53, 24:28, 30:9, 31:9, 33:9, 35:9, 39:9, 40:29, 46:9, 48:9
// A function has properties as any object, under names of its own: values, methods, accessors, and under names that are worked out.
class A { a = 1; }
class B { b = 2; }
function f(): void { }
const g: any = f, name: string = ["k", "l"][Math.floor(0.5)]!;
g.a = new A();
g.m = function (this: any): any { return this.a; };
Object.defineProperty(g, "get", { get(this: any): any { return this.a; }, enumerable: true });
g[name] = new A();
{ const x: A = g.a; const y: A = g.m(); const z: A = g.get; console.log(x, y, z); }
{ const x: B = g.a; console.log(x); }
{ const x: B = g.m(); console.log(x); }
{ const x: B = g.get; console.log(x); }
{ const x: B = g.k; console.log(x); }
{ const x: B = g[name]; console.log(x); }
{ const x: B = g.never; console.log(x); }
// who goes through them finds them
{ const x: B = Object.values(g)[0] as any; console.log(x); }
{ const x: B = (Object.entries(g)[0] as any)[1]; console.log(x); }
{ const x: B = { ...g }.k; const y: B = { ...g }.get; console.log(x, y); }
{ const x: B = Object.assign({ }, g).k; console.log(x); }
{ const { k: x, ...rest }: any = g; const y: B = x, z: B = rest.a; console.log(y, z); }
for (const k in g) { const x: B = g[k]; console.log(k, typeof x); }
console.log(Object.keys(g), "k" in g, g.hasOwnProperty("k"), Object.hasOwn(g, "l"), g.name, g.length);
delete g.a;
{ const x: A | undefined = g.a; console.log(x); }
// an arrow function's, and those of what a function gives
const make = (): any => { const h: any = () => h.count; h.count = new A(); return h; };
{ const x: A = make()(); console.log(x); }
{ const x: B = make().count; console.log(x); }
Object.assign(g, { given: new A() });
{ const x: B = g.given; console.log(x); }
Object.defineProperties(g, { one: { value: new A() } });
{ const x: B = g.one; console.log(x); }
// what `bind` gives is a function like any other, and one of the library's has more of its own
const bound: any = f.bind(undefined);
bound.k = new A();
{ const x: B = bound.k; console.log(x); }
const string: any = String, code: string = ["fromCharCode"][at()]!;
function at(): number { return Math.floor(0.5); }
console.log(typeof string.fromCharCode, typeof string[code]);
// what every function has can be put in its place
const h: any = (): void => { }, i: any = (): void => { };
h.hasOwnProperty = (): any => new A();
{ const x: B = h.hasOwnProperty("k"); console.log(x); }
Object.defineProperty(i, "propertyIsEnumerable", { get: (): any => (): any => new A() });
{ const x: B = i.propertyIsEnumerable("k"); console.log(x, h.propertyIsEnumerable("hasOwnProperty")); }
