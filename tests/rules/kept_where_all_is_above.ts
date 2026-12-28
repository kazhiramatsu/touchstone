// open: 6:7, 6:76, 7:58, 12:37
// One that a literal has made inherits what every object has, whatever is stored there, and so does a copy of one that inherits nothing.
const word = (n: string): string => [...n].join(""), seen: unknown[] = [];
const plain: Record<string, number> = {}, bare: Record<string, number> = Object.create(null);
for (const w of ["a", "b"]) { plain[w] = 1; bare[w] = 1; }
const a: number | undefined = plain[word("toString")], copy = { ...bare }, c: number | undefined = copy[word("toString")];
const parsed = Object.fromEntries(Object.entries(bare)), d: number | undefined = parsed[word("toString")], e: number | undefined = bare[word("toString")];
seen.push(typeof a, typeof c, typeof d, e);
// (what an object has itself may be a function)
const odd: Record<string, any> = {}, at = word("ab");
odd[at] = () => 1;
if (Object.hasOwn(odd, at)) { const n: number = odd[at]; seen.push(typeof n); }
export {};
console.log(seen);
