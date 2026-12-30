// as a library
// What the module makes with something of its own as its prototype inherits from that. What callers hand over does not come from there: it is none of the library's, as ever.
interface Data { n: number }
const common = { unit: "px" };
export const made = (): string => String(Object.create(common).unit);
export const size = (o: Data | Map<string, number>): number => o instanceof Map ? o.size : o.n;
console.log(made(), size({ n: 1 }), size(new Map()));
