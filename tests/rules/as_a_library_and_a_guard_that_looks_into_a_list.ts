// as a library
// Whoever imports a guard that looks into a list of its own believes it. (What callers have under a type may have more names than that tells of, and what they
// can store into they may have changed.)
export type Name = "a" | "b";
const NAMES: readonly Name[] = ["a", "b"];
const SIZES: Record<Name, number> = { a: 1, b: 2 };
export const isName = (s: unknown): s is Name => (NAMES as readonly unknown[]).includes(s);
export const isKey = (s: string): s is Name => Object.hasOwn(SIZES, s);
export class Names {
  readonly #own = new Set<string>(["a", "b"]);
  private readonly kind: Name = "a";
  has(s: string): s is Name { return this.#own.has(s); }
  same(s: string): s is Name { return s === this.kind; }
}
export function parse(s: string): Name {
  if (!(NAMES as readonly string[]).includes(s)) throw new Error(`no name: ${s}`);
  return s as Name;
}
export const amongTheirs = (s: string, theirs: readonly Name[]): Name | undefined => ((theirs as readonly string[]).includes(s) ? (s as Name) : undefined);
export const oneOfTheirs = (s: string, theirs: readonly Name[]): Name | undefined => { for (const n of theirs) if (n === s) return s as Name; return undefined; };
