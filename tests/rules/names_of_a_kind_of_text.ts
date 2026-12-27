// open: 13:27, 14:7, 20:7, 22:7, 22:14
// in part: 9:14, 9:35, 11:12, 11:13, 11:22, 11:41, 12:7, 12:12, 13:27
// A brand on a text says that it has a property, and no text has that. What is asked of a value of the type is that it is a text:
// all more is a name for it, and the answer says so. What the brand's property holds is asked where somebody reads it.
type Path = string & { readonly __brand: "path" };
type Id = number & { readonly __brand: "id" };
class A { a = 1; }

const path = (x: string): Path => x as Path;
const sizes = new Map<Path, number>([[path("a"), 1]]);
for (const [p, n] of sizes) console.log(p.length, n);
const id = 1 as Id;
try { console.log(id + 1, id.__brand.length); } catch { console.log("none"); }
const wrong: Path = 1 as any;
console.log(wrong);

// (these say of a text what every text has, or nothing at all, and there is no more to them)
const any: string & {} = "a", sized: string & { readonly length: number } = "a", maybe: string & { more?: number } = "a";
console.log(any, sized, maybe);
const empty: string & { more?: number } = new A() as any;
console.log(empty);
const both = { a: 1 } as { a: number } & { b: number };
console.log(both);
