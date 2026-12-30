// open: 4:41, 5:1, 5:41, 6:14, 6:47, 7:14, 7:21, 7:52, 7:72, 7:84, 7:94, 7:94
// as a library
// An instance that is given another prototype has the method of that one.
class Yes { readonly value: number = 1; isYes(): this is Yes { return true; } }
class No { readonly text: string = "a"; isYes(): this is Yes { return false; } }
const pick = (n: number): Yes | No => { const no = new No(); Object.setPrototypeOf(no, new Yes()); return n > 0 ? new Yes() : no; };
export const read = (n: number): number => { const r = pick(n); return r.isYes() ? r.value : r.text.length; };
read(0);
read(1);
