// open: 8:95, 8:95, 11:50, 14:14, 14:25, 14:89, 14:99, 14:99
// as a library
// What the method of a class always says, one of a class below it does not say, and something else may be put in its place.
class Yes { readonly value: number = 1; isYes(): this is Yes { return true; } is(): this is Yes { return true; } }
class No { readonly text: string = "a"; isYes(): this is Yes { return false; } is(): this is Yes { return false; } }
class Below extends Yes { override isYes(): this is Yes { return false; } }
const pick = (n: number): Yes | No => (n > 1 ? new Yes() : n > 0 ? new Below() : new No());
export const below = (n: number): number => { const r = pick(n); return r.isYes() ? r.value : r.text.length; };
export const asItIs = (n: number): number => { const r = pick(n); return r.is() ? r.value : r.text.length; };

class One { readonly value: number = 1; isOne(): this is One { return true; } }
class Two { readonly text: string = "a"; isOne(): this is One { return false; } }
const which = (n: number): One | Two => { const one = new One(); (one as { isOne: unknown }).isOne = () => false; return n > 1 ? one : new Two(); };
export const replaced = (n: number): number => { const r = which(n); return r.isOne() ? r.value : r.text.length; };
asItIs(0); asItIs(1); asItIs(2); below(0); below(2); replaced(0);
