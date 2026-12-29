// open: 
// in part: 8:7
// What an object has for its prototype is found by a text too: what comes from outside may be found there.
const word = (n: string): string => [...n].join("");
const seen: unknown[] = [];
const o: Record<string, number> = { a: 1 };
Object.setPrototypeOf(o, { b: new Blob([]).stream() });
const its: number | Function | undefined = o[word("b")];
seen.push(typeof its);
console.log(seen.length);
