// open: 12:13, 12:32, 12:55, 12:55, 12:56, 13:11, 13:20, 17:75, 17:79, 19:47, 19:51, 21:66, 22:69, 22:166, 24:60, 28:7, 28:14, 28:47, 28:56, 28:76, 28:83, 29:17, 30:48, 30:74, 30:76, 31:71, 31:72
// tested: 12:13, 12:32, 12:55, 12:56, 13:20, 17:79, 19:51, 21:66, 22:69, 22:166, 25:75, 28:14, 28:56, 28:84, 28:97, 29:17, 30:48, 30:76, 31:72; open: 24:60; without: 21:66, 22:69, 22:166, 25:75
// Where a test is written down for a cast (--write): its class may be a function's own, share its name or have none.
class A { a: string = "a"; }
class B { b: string = "b"; }
const held = new Map<string, any>([["a", new A()], ["b", new B()]]), log = (x: any): void => { console.log(x?.constructor.name); };
const $isA = (x: unknown): boolean => x instanceof A;                       // (a name like those that are added)
function inner(k: string): void {
  class Own { own: string = "own"; make(): Own { return new Own(); } }
  class Two extends Own { two: string = "two"; }
  const some: any = k === "own" ? new Own() : k === "two" ? new Two() : held.get(k);
  try { log(some as Own); log((some as A | Own)); log((some as Own | Two).make() as Two); } catch (e) { log(e); }
  { const x: Own = [some][0] as Own; log(x); }
}
for (const k of ["own", "two"]) inner(k);
try { inner("b"); } catch (e) { log(e); }
function again(x: any): void { class Other { other: string = "o"; } const y = (x ?? new Other()) as Other; log(y); }
again(held.get("none"));
const Named = class { named: string = "n"; }, n = (held.get("none") ?? new Named()) as InstanceType<typeof Named>; log(n);
// none can be where something else has the class's name, where it has none, and where it is not known
const { nameless } = { nameless: class { z: number = 1; } }; log((held.get("none") ?? new nameless()) as InstanceType<typeof nameless>);
function first(x: any): void { class Dup { dup: string = "1"; } log((x ?? new Dup()) as Dup); } function second(x: any): void { class Dup { dup: string = "2"; } log((x ?? new Dup()) as Dup); }
first(held.get("none")); second(held.get("none"));
function makes() { class Far { far: string = "f"; } return (k: string): Far => held.get(k) ?? new Far(); }
const far = makes(), from = <T>(f: (k: string) => T): T => f("none"); log(from(far));
// the longest begins first, and what stands in brackets, on the left or in an arrow function is found as well
const get = <T>(k: string): T => held.get(k);
const both = get<A>("a") as any as A, arrow = (): A => held.get("a") as A, deep = (get<A>("a"), get<A>("a")) as A; log(both); log(arrow()); log(deep);
let slot: any; (slot as A) = held.get("a"); log(slot); log($isA(slot));
const o: any = { f: () => held.get("a") }; log((o.f as any)() as A); log(((held.get("a") as A)).a);
const chain = held.get("none") as any; log(chain?.get("a") as A); log((held?.get("a") as A)?.a);
