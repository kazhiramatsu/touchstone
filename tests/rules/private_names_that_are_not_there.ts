// open: 4:23, 5:181, 7:15, 10:28, 10:41, 10:65, 10:86, 10:129, 10:149, 12:20, 12:45, 12:80, 13:97, 13:114, 13:168
// What has no `#x` throws when it is asked for that: nothing is ever undefined for want of one.
const lost = (...xs: any[]): any => xs[0], quietly = (f: () => void): void => { try { f(); } catch (e) { lost(e instanceof TypeError); } };
class Other { #x = 1; static read(o: any): number { return o.#x; } static has(o: any): boolean { return #x in o; } read(): number { return this.#x; } }
lost(Other.read(new Other()), new Other().read()); quietly(() => { lost(Other.read({})); }); quietly(() => { lost(Other.read(Object.create(new Other()))); }); quietly(() => { lost(Other.read(lost(5))); }); lost(Other.has({}));
// it is asked for before it is there
class Early { a: number = this.r(); #x = 1; r(): number { try { return this.#x; } catch { return 0; } } } lost(new Early().r());
class Fixed { static a: number = this.r(); static #x = 1; static r(): number { try { return this.#x; } catch { return 0; } } } lost(Fixed.r());
// (what it holds may be undefined all the same)
class Empty { #x?: number; #y!: number; read(): number { return this.#x as number; } other(): number { return this.#y; } } lost(new Empty().read(), new Empty().other());
// what is above an object has it for nobody, and it stays where it is
class Up { #x = 1; get x(): number { return this.#x; } } quietly(() => { const x: number = Object.create(Up.prototype).x; lost(x); });
class Down extends Up { #x = "s"; get y(): string { return this.#x; } } { const d = new Down(), x: number = d.x, y: string = d.y; delete (d as any)[lost("#x")]; const z: number = d.x; lost(x, y, z); }
// `#m()` and `get #g()` are there as long
class Does { #m(): number { return 1; } get #g(): number { return 2; } static of(o: any): number { return o.#m() + o.#g; } } lost(Does.of(new Does())); quietly(() => { lost(Does.of(new Up())); });
export {};
