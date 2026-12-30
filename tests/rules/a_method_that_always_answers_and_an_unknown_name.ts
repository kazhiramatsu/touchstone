// open: 4:50, 7:14, 7:21, 7:93, 7:103, 7:103
// as a library
// Something is put on an instance under a name that nobody knows: that may be the method's.
class Yes { readonly value: number = 1; isYes(): this is Yes { return true; } }
class No { readonly text: string = "a"; isYes(): this is Yes { return false; } }
const pick = (n: number, k: string): Yes | No => { const no = new No(); (no as unknown as Record<string, unknown>)[k] = (): boolean => true; return n > 0 ? new Yes() : no; };
export const read = (n: number): number => { const r = pick(n, "isYes"); return r.isYes() ? r.value : r.text.length; };
read(0);
read(1);
