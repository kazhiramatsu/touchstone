// open: 
// in part: 9:7
// So is what the program has put on the prototype of all objects.
const word = (n: string): string => [...n].join("");
const seen: unknown[] = [];
const pattern: any = new Blob([]).stream();
Object.defineProperty(Object.prototype, "pattern", { value: pattern, enumerable: false });
const o: Record<string, number> = { a: 1 };
const all: number | Function | undefined = o[word("pattern")];
seen.push(typeof all);
console.log(seen.length);
