// open: 9:52, 9:66, 10:53, 10:63, 11:51, 13:7, 13:25, 13:48, 13:66, 14:80, 14:98, 15:45, 15:59, 16:74, 16:91, 17:88, 17:105, 18:96, 20:158, 20:202
// What a call hands over beyond the parameters comes to an array, a new one in each call, each argument at its index there.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B();
let out = "";
const see = (...xs: any[]): void => { for (const x of xs) out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
// the second of two is a B; so is the second part of the pattern; and a variable holds whatever it was ever given
function r1(n: number, ...xs: any[]): void { const x: A = xs[0], y: A = xs[1]; see(x, y); } r1(1, a, b);
function r2(n: any, ...[y, z]: any[]): void { const v: A = y, w: A = z; see(v, w, n); } r2(b, a, b);
function r3(...xs: any[]): void { xs = [a]; const x: A = xs[0]; see(x); } r3(b);
class R4 { xs: any[]; constructor(...xs: any[]) { this.xs = xs; } m(...ys: any[]): any { return [this.xs, ys]; } static s(...zs: any[]): any { return zs; } } const r4: any = new R4(a, b);
const v4: A = r4.xs[1], w4: A = r4.m(b)[1][0], x4: A = r4.xs[0], y4: A = R4.s(a)[0]; see(v4, w4, x4, y4);
function r5(x: any, ...xs: any[]): any { return [x, xs.length, xs[0]]; } const v5: A = r5(a)[2], w5: A = r5(b, a)[2]; see(v5, w5, r5(a)[1]);
[b].forEach((...xs: any[]): void => { const x: A = xs[0], i: A = xs[1]; see(x, i); });
const r6 = (...xs: any[]): any => { xs.push(b); xs[1] = a; return xs; }, v6: A = r6()[0], w6: A = r6(a)[1]; see(v6, w6);
function r7(...xs: any[]): any { const inner = (): any => xs[0]; return inner; } const v7: A = r7(b)(), w7: A = r7(a)(); see(v7, w7);
function r8(this: any, ...xs: any[]): any { return xs[this.n]; } const o8: any = { n: 1, r8 }, v8: A = o8.r8(a, b); see(v8);
// (what a derived class's constructor has been given, though `super(...)` assigns the parameter)
class Under { kept: any; constructor(x?: any) { this.kept = x; } } class Over extends Under { constructor(...xs: any[]) { super((xs = [b] as any)[0]); const x: A | undefined = xs[0]; see(x); } } const v9: A = (new Over(a) as any).kept; see(v9);
console.log("", out);
