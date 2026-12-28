// What an array's method gives that chooses by a function is what the function says yes to.
class A { a = 1; is(): boolean { return true; } }
class B { b = "x"; }
type S = { k: "a"; v: number } | { k: "b"; w: string };
const isText = (x: unknown): x is string => typeof x === "string";
function there<T>(x: T | undefined | null): x is T { return x !== undefined && x !== null; }
const texts = (xs: (string | undefined)[]): string[] => xs.filter((x) => x !== undefined);
const byName = (xs: (string | number)[]): string[] => xs.filter(isText);
const byAll = (xs: readonly (string | null)[]): string[] => xs.filter(there);
const byTruth = (xs: (string | undefined)[]): string[] => xs.filter(Boolean) as string[];
const both = (xs: (string | number)[]): string[] => xs.filter((x): x is string => isText(x) && x.length > 1);
const classes = (xs: (A | B)[]): number => xs.filter((x) => x instanceof A).map((x) => x.a).length;
const tags = (xs: S[]): number[] => xs.filter((x) => x.k === "a").map((x) => x.v);
const first = (xs: (string | number)[]): number | undefined => xs.find((x) => typeof x === "number");
const last = (xs: (A | B)[]): A | undefined => xs.findLast(function (x): x is A { return x instanceof A; });
const parts = (xs: { a?: { b: string } }[]): string[] => xs.filter((x) => x.a !== undefined).map((x) => x.a!.b);
const steps = (xs: (string | number | null)[]): string[] => xs.filter((x) => { if (x === null) return false; const long = String(x).length > 1; return typeof x === "string" && long; }) as string[];
const none = (xs: (string | number)[]): number => { let n = 0; for (const x of xs.filter(() => false)) n += (x as number) + 1; return n; };
console.log(texts(["a", undefined]), byName(["a", 1]), byAll(["a", null]), byTruth(["a", undefined, ""]), both(["ab", "a", 1]), classes([new A(), new B()]), tags([{ k: "a", v: 1 }, { k: "b", w: "s" }]));
console.log(first(["a", 1]), first(["a"]), last([new A(), new B()])?.a, parts([{ a: { b: "x" } }, {}]), steps(["ab", 1, null]), none(["a", 1]));
