// open: 4:7, 4:43, 5:52, 5:57, 5:87, 6:44, 6:68
// as a library
// Of a function of which callers say nothing it is not known what it does with what it is called for.
const mine = { n: 1 as number | string }, others = { n: 2 as number | string };
export const lend = (f: any): void => { for (const o of [mine, others]) Reflect.apply(f, o, []); };
export const count = (): number => (typeof others.n === "number" ? others.n : 0);
