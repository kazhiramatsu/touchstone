// open: 8:62, 9:61, 10:46
// as a library
// A store at a place that a tuple of theirs always has, or right behind those, leaves no hole in it.
export const swap = (t: [string, string]): string => { [t[0], t[1]] = [t[1], t[0]]; return t[1]; };
export const more = (t: [bigint, bigint?]): void => { t[1] = 2n; };
export const first = (o: { of: [boolean, number, ...number[]] }): void => { o.of[1] += 1; o.of[2] = 3; };
// (further out it does, and so it does in a list of which the type does not say how long it is)
export const further = (t: [symbol, ...symbol[]]): void => { t[2] = Symbol(); };
export const either = (t: Date[] | [Date, Date]): void => { t[1] = new Date(0); };
export const list = (t: RegExp[]): void => { t[1] = /a/; };
