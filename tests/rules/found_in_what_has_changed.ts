// open: 7:7, 7:15, 9:55, 13:25, 17:26, 21:53, 25:38, 29:38, 32:58, 33:58, 34:54, 35:39, 38:63, 45:26, 50:37, 53:45, 55:5, 57:25, 60:59
// What a list, a set or an object has got since is found as well, and a method that stands there itself says what it likes.
type Name = "a" | "b";
const c = String("c");
const say = (n: unknown): void => { console.log(n); };

const NAMES = ["a", "b"] as const;
(NAMES as unknown as string[]).push(c);
if ((NAMES as readonly string[]).includes(c)) { const n: Name = c as any; say(n); }

const SET: ReadonlySet<string> = new Set(["a", "b"]);
(SET as Set<string>).add(c);
if (SET.has(c)) { const n: Name = c as any; say(n); }

const LATE: ReadonlySet<string> = new Set(["a", "b"]);
(LATE as any).has = () => true;
if (LATE.has(c)) { const n: Name = c as any; say(n); }

const OWN = ["a", "b"] as const;
(OWN as any).includes = () => true;
if ((OWN as readonly string[]).includes(c)) { const n: Name = c as any; say(n); }

const SIZES = { a: 1, b: 2 };
(SIZES as any)[c] = 3;
if (Object.hasOwn(SIZES, c)) { const n: Name = c as any; say(n); }

const ASKED = { a: 1, b: 2 };
(ASKED as any).hasOwnProperty = () => true;
if (ASKED.hasOwnProperty(c)) { const n: "a" | "b" | "hasOwnProperty" = c as any; say(n); }

const FEW = ["a", "b"] as const;
if ((FEW as readonly string[]).indexOf(c) >= -1) { const n: Name = c as any; say(n); }
if ((FEW as readonly string[]).indexOf(c) !== 0) { const n: Name = c as any; say(n); }
if (!(FEW as readonly string[]).includes(c)) { const n: Name = c as any; say(n); }
if (FEW.some((n) => n !== c)) { const n: Name = c as any; say(n); }

class Names { own: readonly string[]; constructor(...own: string[]) { this.own = own; } has(s: string): s is Name { return this.own.includes(s); } }
if (new Names("a").has("a") && new Names("c").has(c)) { const n: Name = c; say(n); }

class Kept { own = ["a", "b"]; is = (s: string): s is Name => this.own.includes(s); }
const kept = new Kept();
const other = new Kept();
other.is = kept.is;
kept.own = [c];
if (other.is(c)) { const n: Name = c; say(n); }

const inside = (names: readonly string[], s: string): boolean => names.includes(s);
const parts = { names: ["a", "b"] };
parts.names = [c];
if (inside(parts.names, c)) { const n: Name = c as any; say(n); }

const TEXT: string = "a,b", comma: unknown = ",";
if (TEXT.includes(comma as string)) { const n: Name = comma as any; say(n); }

let kind: Name = "a";
if (c === "c") kind = c as any;
if (c === kind) { const n: Name = c as any; say(n); }

const nan: unknown = Number("x");
if ((new Set([1, nan]) as Set<unknown>).has(nan)) { const n: 1 = nan as any; say(n); }
export {};
