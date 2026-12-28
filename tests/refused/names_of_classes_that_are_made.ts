// no rule: 5:34, 6:30, 7:7, 8:29
// What a private member of its instances names a class by, and then everything in it, TypeScript's translation (to ES2022) keeps in a variable, and that
// has nothing in it until the class is done.
const lost = (...xs: any[]): any => xs[0];
class Named { static self: any = Named; #m(): any { return Named; } go(): any { return this.#m(); } } lost(Named.self);
class Made { static it = new Made(); #a = Made.name; b = this.#a; } lost(Made.it.b);
class Shown { static at = lost(this).ask(); static ask(): any { return Shown; } get #g(): any { return Shown; } go(): any { return this.#g; } } lost(Shown.at);
class Block { static { lost(Block); } #m = () => () => Block; go(): any { return this.#m; } } lost(Block);
// (these are fine: nothing asks for the name before the class is done, or no private member of the instances does)
class Later { static make = (): Later => new Later(); #m(): any { return Later; } go(): any { return this.#m(); } } lost(Later.make().go());
class Fixed { static self: any = Fixed; static #m(): any { return Fixed; } static go(): any { return this.#m(); } } lost(Fixed.self.go());
class Typed { static self: any = Typed; #m(x: Typed): any { return x; } go(): any { return this.#m(this); } } lost(Typed.self);
class Stored { static self: any = Stored; accessor #a: any = Stored; go(): any { return this.#a; } } lost(Stored.self);
export {};
