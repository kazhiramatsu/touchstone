// open: 5:14, 5:22, 5:68, 5:72, 5:127, 5:146, 6:14, 6:151, 6:152, 6:193
// as a library
// Where the module changes what comes as `unknown`, one thing may come twice: nothing that has been found in the one says something of the other.
const isUser = (x: any): x is { name: string } => typeof x?.name === "string";
export const twice = (xs: unknown[]): string => { const x = xs[0], y = xs[1] as { name: unknown }; if (!isUser(x)) return ""; y.name = 5; return x.name; };
export const waited = async (load: () => Promise<unknown>): Promise<string> => { const x = await load(), y = await load(); if (!isUser(x)) return ""; (y as { name: unknown }).name = 5; return x.name; };
