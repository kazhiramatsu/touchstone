// What `Object.groupBy` gives inherits nothing either, whatever is stored there by a name that is made as the program runs.
const word = (n: string): string => [...n].join("");
const by: Partial<Record<string, string[]>> = Object.groupBy(["a", "b"], (x) => x);
by[word("b")] = undefined;
const list: string[] | undefined = by[word("a")], gone: string[] | undefined = by[word("toString")];
export {};
console.log(list, gone);
