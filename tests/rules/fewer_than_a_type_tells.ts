// open: 5:11, 6:11, 10:15, 10:38, 11:78, 11:135, 12:78, 12:140, 13:45, 14:41, 15:44, 16:51, 16:89, 18:22, 18:22, 19:60, 20:69, 20:83, 21:21, 21:31, 21:31, 21:69, 22:32, 22:66, 23:30, 23:33, 23:34, 23:68, 24:80, 25:96, 26:68, 27:32, 27:67, 28:44, 28:66, 28:107, 28:125, 29:31, 29:32, 29:66, 30:36, 30:36, 30:86, 31:94, 33:13, 33:86, 34:13, 34:61, 34:108, 35:13, 35:96, 36:13, 36:71, 36:76, 36:98, 37:13, 37:56, 37:68, 37:87, 37:99, 37:118, 37:127, 38:13, 38:75, 38:85, 39:45, 39:75, 40:76, 41:73, 41:114, 42:72, 42:88, 43:79, 43:143, 44:74, 44:170, 44:224, 45:14, 45:72, 45:90, 46:14, 46:82, 47:158, 48:119, 48:135, 50:9, 50:39, 50:50, 50:62, 51:71, 51:118, 51:118, 51:151, 51:151, 51:182, 51:182, 51:218, 52:41, 52:41, 52:96, 53:32, 53:32, 53:73, 53:87, 54:32, 54:32, 54:78, 54:92, 55:39, 55:78, 55:92, 56:44, 56:66, 56:107, 56:107
// in part: 45:58, 45:105
// A list has fewer elements than its type tells of, and is handed over by a spread, `apply` or `bind`: the library tells what it is not given from an
// undefined that it is given, and a rest has then less than its type tells of.
class A { a = 1; }
class B { b = 1; }
const seen: string[] = [];
const see = (x: unknown): void => { seen.push(x === undefined ? "nothing" : x instanceof A ? "A" : x instanceof B ? "B" : typeof x); };
type Two = [any, any];
const short = (...xs: any[]): Two => xs as unknown as Two;
{ const xs: any[] = [new A(), new A()], f = (p: any, q: any): any => { const y: undefined = p; see(y); return undefined; }; xs.reduce(...short(f)); }
{ const xs: any[] = [new A(), new A()], f = (p: any, q: any): any => { const y: undefined = p; see(y); return undefined; }; xs.reduceRight(...short(f)); }
{ const xs: any[] = new Array(...short(3)), x: number = xs[0]; see(x); }
{ const xs: any[] = Array(...short(3)), x: number = xs[0]; see(x); }
{ const xs: any[] = Array.of(...short(3)), x: number = xs[0]; see(x); }
{ const xs: any[] = [new B(), new A()]; xs.splice(...short(0)); xs.push(new A()); const x: B = xs[0]; see(x); }
{ const xs: any[] = [1, 2], x: string = String(...(short() as unknown as [any])); see(x); }
{ const d = new Date(...short()), n: number = d.getTime(); see(n); }
{ const o: any = Object(...(short() as unknown as [any])), x: undefined = o; see(x); }
{ const xs: any[] = [new B()]; xs.unshift(...short(new A())); const x: A = xs[0], y: undefined = xs[1]; see(x); see(y); }
{ const xs: any[] = [].concat(...(short([new A()]) as [any, any])), y: undefined = xs[1], n = xs.length; see(y); see(xs[0]); }
{ const xs: any[] = [new A()]; xs.fill(...short(new B())); const x: A = xs[0]; see(x); }
{ const s: any = "a,b".split(...(short() as unknown as [string])), x: string = s[0]; see(x); }
{ const m = new Map<any, any>(...(short([[1, new B()]]) as unknown as [any])), x: A = m.get(1); see(x); }
{ const p = Promise.resolve(...(short() as unknown as [any])); void p.then((v: any) => { const x: A = v; }); }
{ const o: any = Object.assign(...(short({ x: new B() }) as Two)), x: A = o.x; see(x); }
{ const xs: any[] = Array.from(...(short({ length: 1 }) as Two)), x: A = xs[0]; see(x); }
{ const f: any = (...xs: any[]) => { const n: undefined = xs[1], m: undefined = xs[0]; see(n); see(m); }; [new A()].forEach(...(short(f) as Two)); }
{ const e: any = new Error(...(short() as unknown as [string])), m: undefined = e.message; see(m); }
{ const o: any = Reflect.construct(...(short(A, []) as unknown as [any, any, any])), x: B = o; see(x); }
{ const o: any = Reflect.get(...(short({ v: new B() }, "v") as unknown as [any, any, any])), x: A = o; see(x); }
// a rest that is handed less than its type tells of
const r1 = (...args: [A, B]): void => { const none: any = "0" in args ? 1 : new B(), x: number = none; see(x); }; (r1 as any)();
const r2 = (...args: [A, B]): void => { let q: any = 1; if (args.length === (0 as any)) q = new B(); const x: number = q; see(x); }; (r2 as any)();
const r3 = (...args: [A, B]): void => { const q: any = Object.hasOwn(args, "1") ? 1 : new B(), x: number = q; see(x); }; (r3 as any)(new A());
const r4 = (...args: [A, B]): void => { let last: any = 1; for (const a of args) last = a; const x: A = last; see(x); }; (r4 as any)();
const r5 = (...args: [A, B]): void => { const p: any = args.pop(), x: B = p, y: any = args.pop(), z: A = y, w: any = args[0], v: A = w; see(x); see(z); see(v); }; (r5 as any)(new A()); r5(new A(), new B());
const r6 = (...args: [A, B]): void => { const [p, ...more]: any[] = args, x: A = p, y: B = more[0]; see(x); see(y); }; (r6 as any)(); r6(new A(), new B());
const r7 = (...args: [any, any]): void => { args.length = 0 as any; const x: A = args[0]; see(x); }; r7(new A(), 1);
const r8 = (...args: [any, any]): void => { delete (args as any)[0]; const x: A = args[0]; see(x); }; r8(new A(), 1);
const r9 = (...args: [any, any]): void => { const o: any = { ...args }, x: A = o[0], y: any = Object.keys(o)[0], z: string = y; see(x); see(z); }; (r9 as any)();
const r10 = (...args: [any, any?]): void => { args[1] = new B(); const x: B = args[1], y: A = args[0]; see(x); see(y); }; (r10 as any)();
const r11 = (...args: [any, any]): void => { args.forEach((v: any) => { const x: A = v; see(x); }); const m: any[] = args.map((v: any) => v), y: A = m[1]; see(y); }; (r11 as any)(new A()); r11(1, 2);
const r12 = (...args: [any, any]): any => { const at: any = args.at(-1), x: A = at; see(x); return args.concat([1] as any); }; { const c: any[] = r12(new A(), new B()), y: A = c[2]; see(y); const d: any[] = (r12 as any)(), z: undefined = d[0]; see(z); }
function r13(...args: [any, any]): void { const n: any = arguments[2], x: undefined = n, m: undefined = arguments[0]; see(x); see(m); } (r13 as any)(1, 2, new B());
const r14 = (...args: [any, any]): void => { const more: any = (args as any)[2], x: undefined = more; see(x); }; (r14 as any)(1, 2, new B());
class C { args: any[]; constructor(...args: [any, any]) { this.args = args; } get first(): any { return this.args[0]; } } { const c: any = new (C as any)(), x: A = c.first; see(x); const d = new C(new A(), 1), y: A = d.first; see(y); }
class D extends C { constructor(...args: [any, any]) { super(...args); } } { const c: any = new D(...short(new B())), x: A = c.first, y: number = c.args[1]; see(x); see(y); }
// the library's own functions through `call`, `apply` and `bind`
{ const xs: any[] = Array.apply(null, short(3)), x: number = xs[0]; see(x); }
{ const xs = [new A(), new A()], f = (p: any, q: any): any => { const y: undefined = p; see(y); return undefined; }; xs.reduce.call(xs, ...short(f)); xs.reduce.apply(xs, short(f)); xs.reduce.bind(xs, ...short(f))(); (xs.reduce.bind(xs) as any)(f); }
{ const xs: any[] = [new B(), new A()]; xs.splice.apply(xs, short(0)); xs.push(new A()); const x: B = xs[0]; see(x); }
{ const xs: any[] = [new B()]; xs.push.apply(xs, short(new A())); const x: A = xs[0], y: undefined = xs[1]; see(x); see(y); }
{ const xs: any[] = [new B()]; xs.unshift.call(xs, ...short(new A())); const x: A = xs[0], y: undefined = xs[1]; see(x); see(y); }
{ const xs: any[] = [new B()], push = xs.push.bind(xs); push(new A()); const x: A = xs[0], y: undefined = xs[1]; see(x); see(y); }
{ const f: any = (...xs: any[]) => { const n: undefined = xs[1], m: undefined = xs[0]; see(n); see(m); }; [new A()].forEach.apply([new A()], short(f) as Two); }
console.log(seen.join());
