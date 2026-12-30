// as a library
// Of the prototype of a class from elsewhere it may be asked which one it is, and what is no class may have something by that name.
type Maker = { new (): { push(): number }; prototype: { push(): number } };
export function same(C: Maker, x: object): boolean { return Object.getPrototypeOf(x) === C.prototype || (C.prototype as any) == x; }
export const has = (C: Maker, x: { push(): number }): boolean => x.push === (C.prototype as any).push;
export function counted(o: { prototype: number }): number { return o.prototype + 1; }
