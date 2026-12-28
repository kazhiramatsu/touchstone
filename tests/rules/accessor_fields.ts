// open: 14:26, 16:15, 16:15, 16:15, 16:31, 16:31, 16:52, 16:52, 16:52, 16:158, 16:180, 16:202, 21:113, 23:34, 23:34, 24:35, 25:14, 25:14, 25:132, 25:185, 29:20, 29:56
// `accessor x` is a pair of functions on the prototype over a private field that nobody can name.
const lost = (...xs: any[]): any => xs[0];
class Box {
  accessor a = 1; accessor b: string | undefined; static accessor c = "c"; accessor #d = 2; accessor e: number | string = 1; accessor "f g" = 3;
  get d(): number { return this.#d; } set d(v: number) { this.#d = v; }
}
const box = new Box(); box.a = 5; box.b = "b"; Box.c = "d"; box.d = 7;
const v0: number = box.a, v1: string | undefined = box.b, v2: string = Box.c, v3: number = box.d, v4: number = box["f g"]; lost(v0, v1, v2, v3, v4);
// what a test has let through is there until something is stored
if (typeof box.e === "number") { const n: number = box.e; lost(n); } box.e = "s"; const v6: string = box.e; lost(v6);
if (typeof box.e === "string") { lost(box); const n: string = box.e; lost(n); }
// it is no property of the instance's
const copy = { ...box }, v7: number = (copy as any).a, v8: boolean = "a" in box, v9: string[] = Object.keys(box); lost(v7, v8, v9);
// something else that is stored there, and one that nothing has been stored in
class Wrong { accessor a = 1; accessor b!: number; static accessor c = 1; } const wrong = new Wrong(); (wrong as any).a = "s"; (Wrong as any).c = "s"; const w0: number = wrong.a, w1: number = wrong.b, w2: number = Wrong.c; lost(w0, w1, w2);
// below the class another accessor may stand there, or a field
class Up { accessor x = 1; accessor y = 2; }
class Down extends Up { override accessor x = 3; up(): number { return super.x; } }
class Written extends Up { override get x(): any { return super.x + 1; } override set x(v: any) { super.x = v; } override get y(): any { return "y"; } }
const all: Up[] = [new Up(), new Down(), new Written()]; for (const u of all) { u.x = 4; const n: number = u.x, m: number = u.y; lost(n, m); } const d0: number = new Down().up(); lost(d0);
// one that the constructor gives its value: it is there from the beginning on, unless a class below has another
class In { accessor one: number; accessor two: number; accessor three: number; constructor(x: any) { this.one = 1; if (lost(true)) this.two = 2; this.three = 3; lost(x); } }
const i0: number = new In(1).one, i1: number = new In(1).two, i2: number = new In(1).three; lost(i0, i1, i2);
class Over { accessor a: number; constructor() { this.a = 1; } } class Under extends Over { override set a(x: number) { lost(x); } override get a(): number { return super.a; } } const u0: number = new Under().a; lost(u0);
class Of<T> { accessor of: T; constructor(of: T) { this.of = of; } } const o0: string = new Of("s").of, o1: number = new Of(1).of; lost(o0, o1);
// what it begins with asks the instance, and the class
class Late { accessor b = 1; accessor c = this.b; static accessor f = 1; static accessor g = this.f; } const l1: number = new Late().c, l2: number = Late.g; lost(l1, l2);
try { class Soon { a = this.b; accessor b = 1; } const l0: number = new Soon().a; lost(l0); } catch (e) { lost(e instanceof TypeError); }
export {};
// Node's own translation does otherwise: it does not know the word.
