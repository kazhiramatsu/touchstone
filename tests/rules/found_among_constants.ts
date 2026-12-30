// What has been found in a list, in a set or among the names of an object is one of what is there.
const NAMES = ["a", "b"] as const;
type Name = (typeof NAMES)[number];
const inTheList = (s: string): s is Name => (NAMES as readonly string[]).includes(s);
const oneOfThem = (s: string): s is Name => NAMES.some((n) => n === s);
const atAnIndex = (s: string): Name | undefined => ((NAMES as readonly string[]).indexOf(s) !== -1 ? (s as Name) : undefined);
const writtenOut = (s: string): Name | undefined => (["a", "b"].includes(s) ? (s as Name) : undefined);

const SIZES = { a: 1, b: 2 };
const amongTheNames = (s: string): s is Name => Object.hasOwn(SIZES, s);
const askedOfItself = (s: string): s is Name => SIZES.hasOwnProperty(s);
const amongTheKeys = (s: string): s is Name => Object.keys(SIZES).includes(s);

const SET: ReadonlySet<string> = new Set(["a", "b"]);
const MAP: ReadonlyMap<string, number> = new Map([["a", 1], ["b", 2]]);
const inTheSet = (s: string): s is Name => SET.has(s);
const inTheMap = (s: string): s is Name => MAP.has(s);

const LEVELS = { low: 1, high: 2 } as const;
const isLevel = (v: unknown): v is 1 | 2 => Object.values(LEVELS).some((l) => l === v);
const isOneOrTwo = (v: number): v is 1 | 2 => ([1, 2] as number[]).includes(v);

class Names {
  private readonly own = ["a", "b"] as const;
  has(s: string): s is Name { return (this.own as readonly string[]).includes(s); }
}
const names = new Names();
const same = (s: string, n: Name): Name | undefined => (s === n ? (s as Name) : undefined);

for (const s of ["a", "b", "c", "toString"]) {
  const found: Name[] = [];
  if (inTheList(s)) found.push(s);
  if (oneOfThem(s)) found.push(s);
  if (amongTheNames(s)) found.push(s);
  if (askedOfItself(s)) found.push(s);
  if (amongTheKeys(s)) found.push(s);
  if (inTheSet(s)) found.push(s);
  if (inTheMap(s)) found.push(s);
  if (names.has(s)) found.push(s);
  console.log(s, found.length, atAnIndex(s), writtenOut(s), same(s, "a"));
}
const levels: (1 | 2)[] = [];
for (const v of [1, 2, 3, "low"] as unknown[]) if (isLevel(v)) levels.push(v);
for (const v of [1, 2, 3]) if (isOneOrTwo(v)) levels.push(v);
console.log(levels.length);
