// open: 8:77, 8:84
// as a library
// Who gets the prototype of a class as a dictionary may hand it on to what deletes from it. There is no rule for that under a name that nobody knows, so it is done by each name there is.
class Alone { count(): number { return 1; } }
export const alone = (): { [k: string]: number } => Alone.prototype as any, counted = (): number => new Alone().count();
class Above { said(): number { return 1; } }
class Below extends Above { said(): any { return "a"; } }
export const below = (): { [k: string]: number } => Below.prototype as any, says = (): string => new Below().said();
class Two extends Above { said(): number { return 2; } }
export const two = (): number => new Two().said();
class Kept { [Symbol.iterator](): number { return 1; } #own(): number { return 1; } "a b"(): number { return this.#own(); } }
export const kept = (): { [k: string]: number } => Kept.prototype as any, own = (): number => new Kept()["a b"]() + (new Kept() as any)[Symbol.iterator]();
export const drop = (o: { [k: string]: number }, k: string): void => { delete o[k]; };
