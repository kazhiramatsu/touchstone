// open: 5:7, 6:12, 7:14, 7:22
// as a library
// The module's own things are followed, whatever they are said to be: one that has something under the name is told.
interface A { a: string } interface B { a: string; b?: bigint }
const more = { a: "a", b: Symbol() }, less = { a: "b" };
const as = (x: A): B => x;
export const first = (): B => as(more);
const other = (x: A): B => ({ ...x });
export const second = (): B => other(less);
