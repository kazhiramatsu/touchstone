// What is stored by a name that is made as the program runs is no word on whether the object inherits something: what
// `Object.create(null)` has made still finds nothing but its own.
const word = (n: string): string => [...n].join(""), seen: unknown[] = [];
const count = (ws: readonly string[]): Record<string, number> => {
  const o: Record<string, number> = Object.create(null);
  for (const w of ws) o[w] = (o[w] ?? 0) + 1;
  return o;
};
const tally = (ws: readonly string[]): number => {
  const o: Record<string, number> = Object.create(null);
  for (const w of ws) { const n: number | undefined = o[w]; o[w] = n === undefined ? 1 : n + 1; }
  return Object.keys(o).length;
};
const all = count("a toString a".split(" ")), one: number | undefined = all[word("toString")], none: number | undefined = all[word("valueOf")];
seen.push(one, none, tally("a toString a".split(" ")));
export {};
console.log(seen);
