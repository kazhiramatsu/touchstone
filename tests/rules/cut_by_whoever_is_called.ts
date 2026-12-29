// open: 6:28, 6:84, 6:98
// as a library
// Whoever is called while a list is gone through may call what makes that list shorter, if the module gives anything like it out.
const kept: string[] = ["a", "b"], cut: string[] = ["a", "b"], beside: string[] = ["a", "b"];
export const inKept = (is: (x: string) => boolean): string | undefined => kept.find((x) => { const s: string = x; return is(s); });
export const inCut = (is: (x: string) => boolean): string | undefined => cut.find((x) => { const s: string = x; return is(s); });
export const given = (xs: string[], is: (x: string) => boolean): string | undefined => xs.find(is);
export const less = (): void => { cut.pop(); };
export const none = (): void => { beside.pop(); };
export const theirs = (o: { all: string[] }, is: (x: string) => boolean): string | undefined => o.all.find(is);
