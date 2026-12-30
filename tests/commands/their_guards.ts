interface Big { readonly by: number }
interface Asks { isBig(x: unknown): x is Big }
const isText = (x: unknown): x is string => typeof x === "string";
export const first = (x: Big | string, asks: Asks): number => (asks.isBig(x) ? x.by : x.length);
export const second = (x: Big | string, isSmall: (x: unknown) => x is string): number => (isSmall(x) ? x.length : x.by);
export const third = (x: unknown): number => (isText(x) ? x.length : Array.isArray(x) ? 1 : 0);
class Own { readonly by = 1; isOwn(): this is Own { return true; } }
export const fourth = (): number => { const own = new Own(); return own.isOwn() ? own.by : 0; };
