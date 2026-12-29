// open: 7:42, 7:97, 7:111, 8:28, 8:84, 8:98
// as a library
// A caller may make a list shorter through the module, with a function that is called while the module goes through that list.
const out: string[] = ["a", "b"], own: string[] = ["a", "b"];
export const all = (): string[] => out;
export const less = (xs: string[]): void => { xs.pop(); };
export const given = (xs: string[], is: (x: string) => boolean): string | undefined => xs.find((x) => { const s: string = x; return is(s); });
export const inOut = (is: (x: string) => boolean): string | undefined => out.find((x) => { const s: string = x; return is(s); });
export const inOwn = (is: (x: string) => boolean): string | undefined => own.find((x) => { const s: string = x; return is(s); });
