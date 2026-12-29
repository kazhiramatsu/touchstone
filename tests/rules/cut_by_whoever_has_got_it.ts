// open: 7:42, 7:97, 7:111
// as a library
// What a caller hands over may be the list that the module has given out before, which a caller may have made shorter through the module.
const out: string[] = ["a", "b"], own: string[] = ["a", "b"];
export const all = (): string[] => out;
export const less = (): void => { out.pop(); own.pop(); };
export const given = (xs: string[], is: (x: string) => boolean): string | undefined => xs.find((x) => { const s: string = x; return is(s); });
