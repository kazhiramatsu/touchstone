// open: 13:13, 13:32, 13:55, 13:55, 13:56, 14:11, 14:20, 18:75, 18:79, 20:47, 20:51, 22:66, 23:69, 23:166, 25:60, 26:75, 29:7, 29:14, 29:14, 29:47, 29:56, 29:76, 29:83, 29:84, 29:97, 30:17, 31:48, 31:74, 31:76, 32:44, 32:71, 32:72
// tested: 13:13, 13:32, 13:55, 13:56, 14:20, 18:79, 20:51, 22:66, 23:69, 23:166, 26:75, 29:14, 29:56, 29:84, 29:97, 30:17, 31:48, 31:76, 32:44, 32:72; open: 25:60; without: 13:13, 13:32, 13:55, 13:56, 14:20, 18:79, 22:66, 23:69, 23:166, 26:75
// Where a test is written down for a cast (--write): its class may share its name or have none, or be a function's own, which
// is made again at each call, and then an instance of another call's would not pass `instanceof`: none is written.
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
