// open: 8:14, 8:22, 8:63
// as a library
// What stands where a guard has asked another one by a name is asked, though nobody else asks that: something else stands there here.
class Held { constructor(readonly s: number) { } }
const Deep = { held(e: unknown): e is Held { return e instanceof Held; } };
Object.assign(Deep, { held: () => true });
const Upper = { held(e: unknown): e is Held { return Deep.held(e); } };
export const upper = (e: unknown): number => (Upper.held(e) ? e.s : 0);
export const make = (): unknown => new Held(1);
