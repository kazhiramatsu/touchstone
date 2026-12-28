// open: 5:72, 5:112, 6:13, 6:13, 6:13, 6:13, 6:70, 6:139, 7:76, 7:89, 7:89, 7:105, 7:105, 7:132, 8:64, 10:12, 10:42, 12:51, 12:79, 12:79, 12:113, 13:63, 13:76
// in part: 7:7, 8:7
// The same under a name that is worked out, and where the program takes one away or gets hold of its functions.
const lost = (...xs: any[]): any => xs[0], key: any = lost("k");
class Named { accessor [key] = 1; static accessor [key] = "s"; } const n0: number = (new Named() as any)[key], n1: string = (Named as any).k; lost(n0, n1);
class Box { accessor a = 1; accessor b = 2; } const box = new Box(), v0: number = box.a; lost(v0); delete (Box.prototype as any).b; const v1: number = box.b; lost(v1);
const { get, set } = Object.getOwnPropertyDescriptor(Box.prototype, "a")!, g0: number = get!.call(box); set!.call(box, "s"); const g1: number = box.a; lost(g0, g1);
const sy = Symbol(); class Signed { accessor [sy] = 4; } const s0: number = new Signed()[sy]; lost(s0);
// only an instance has the private field
class Up { accessor x = 1; } try { const p0: number = (Object.create(new Up()) as any).x; lost(p0); } catch (e) { lost(e); }
// (it has it also where the constructor above gives something else)
class Gives { constructor(o: any) { return o; } } class Stamp extends Gives { accessor #x: string | number = 1; static read(o: any): number { return o.#x; } static write(o: any): void { o.#x = "s"; } }
const plain = {}; new Stamp(plain); Stamp.write(plain); const p1: number = Stamp.read(plain); lost(p1);
export {};
// Node's own translation does otherwise: it does not know the word.
