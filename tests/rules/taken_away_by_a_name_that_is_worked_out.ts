// open: 5:7, 8:14, 8:21, 8:35
// as a library
// `mine` is given out as something of which `a` may be missing, and handed back inside of something else: there `a` is taken away by a name that is worked out.
interface Named { readonly a?: string }
const mine: { a: string } = { a: "x" };
export const get = (): Named => mine;
export const drop = (h: { of: Named }): void => { for (const k in h.of) delete (h.of as any)[k]; };
export const read = (): string => mine.a;
