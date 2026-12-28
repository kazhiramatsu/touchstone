// A method of an array calls its function with an element that is undefined: only where there is none does the new array have a hole.
export {};
const maybe: (number | undefined)[] = [1, undefined], sure: number[] = maybe.map((x) => x ?? 0);
const texts = (...xs: unknown[]): string[] => xs.map((x) => String(x));
const ages = new Map([["a", 1]]), found: number[] = ["a", "b"].map((k) => ages.get(k)).map((x) => x ?? 0);
const part: number[] = maybe.slice(0, 1).map((x) => x ?? 0), all: number[] = maybe.concat(maybe, undefined).map((x) => x ?? 0);
const cut: number[] = [...maybe].splice(0, 1).map((x) => x ?? 0);
console.log(sure, texts(1, undefined, null), found, part, all, cut);
