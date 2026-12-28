// open: 7:58, 9:33, 9:56, 9:79, 9:101, 9:123, 12:49, 12:73, 12:99, 14:33, 15:7, 15:29, 15:55, 15:63, 15:77, 15:96, 16:7, 16:35, 16:65, 19:24, 21:11, 21:36, 21:59, 21:142, 22:7, 22:19, 22:91, 22:99, 24:89, 25:13, 25:33, 26:7, 26:30, 26:53
// What `Object.assign` finds besides the names that the types tell of goes under any name but these, and is found under each other one.
class A { a = 1; } class B { b = 2; } class C { c = 3; }
const hidden = { x: new A(), y: new B(), 3: new C() }, less: { x: A } = hidden, more: { x: A; z?: A } = { x: new A(), w: new C() } as any;
class K { x: A = new A(); k: A = new A(); }
const k = new K(), other = new K();
function early(q: K): any { return (q as any).y; } const before: undefined = early(k); console.log(before);
Object.assign(k, less); Object.assign(k, more); Object.assign(other, less);
const kx: A = k.x, kk: A = k.k, ky1: B = (k as any).y, ky2: A = (k as any).y, kz: A = (k as any).z, kw: C = (k as any).w, oz: undefined = (other as any).z;
console.log(kx, kk, ky1, ky2, kz, kw, oz);
// (by a name that is worked out, by a number, and by going through all of it)
const n: string = ["x", "y"].join("").slice(1), all: A = (k as any)[n], three: C = (k as any)[3], one: A = Object.values(other)[2] as any;
console.log(all, three, one);
for (const at in other) { const v: A = (other as any)[at]; console.log(v); }
const again = { ...other }, ay: A = (again as any).y, ax: A = again.x, { x, ...rest } = other, ry: A = (rest as any).y; console.log(ay, ax, x, ry);
const said: { y?: A } = k as any, by: { y?: B } = other as any, index: { [name: string]: A } = other as any; console.log(said, by, index);
// (an instance of a class above it finds nothing of it, and what stands above the instance is found first where the instance has nothing)
class Below extends K { get g(): A { return this.x; } } const below = new Below(); Object.assign(below, less);
const bg: A = below.g, bh: B = (below as any).g, my: undefined = (new K() as any).y; console.log(bg, bh, my);
// (a setter takes what comes under its name)
class S { at: A | undefined; set y(v: A) { this.at = v; } get y(): A { return this.at!; } } const s = new S(); Object.assign(s, less); const sy: A = s.y; console.log(sy);
const l = { set y(v: A) { console.log(v); }, x: 1 }; Object.assign(l, less as any); const lx: A = l.x as any; console.log(lx);
// (first all but more names, and then all but fewer; and names that no text of the kernel's can hold)
const turned = new K(); Object.assign(turned, more); Object.assign(turned, less); const tz: A = (turned as any).z; console.log(tz);
class Odd { "\ud800" = new A(); "\ud801" = new A(); } const odd = new Odd(), given: { "\ud800": A } = { "\ud800": new A(), "\ud801": new B() } as any; Object.assign(odd, given);
const o0: A = odd["\ud800"], o1: A = odd["\ud801"], o2: undefined = (odd as any)["\ud802"]; console.log(o0, o1, o2);
