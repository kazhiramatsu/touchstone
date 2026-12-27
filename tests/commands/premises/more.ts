// The same of a setter, of constructors, and of calls that do not say themselves what each parameter gets.
class Cell { private n = 0n; set value(v: bigint) { this.n = v; } get value(): bigint { return this.n; } }
class Base { constructor(readonly n: bigint) { } } class Above extends Base { constructor(n: bigint) { super(n); } }
const cell = new Cell(), loose: any = cell; cell.value = 2n; loose.value = 2;
console.log(cell.value, new Base(1n).n, new Above(JSON.parse("1")).n, new Above(2n).n);
const pair = (a: string, b: number): string => a + b, given: any[] = ["a", "b"];
console.log(pair("a", 1), pair(...(given as [string, number])), pair.call(undefined, "a", 2), Reflect.apply(pair, undefined, ["c", 3]));
const flags = (x: { on: boolean; by?: string }): string => x.by ?? String(x.on); const half: any = { on: true, by: 1 };
console.log(flags({ on: true }), flags(half));
const later = (f: (x: bigint) => bigint): bigint => f(1n); console.log(later((x) => x + 1n), later((x) => (x as any) + "s"));
const self = { n: 1n, get(this: { n: bigint }): bigint { return this.n; } }, get: any = self.get; console.log(self.get()); try { get(); } catch { console.log("no"); }
const coded = (x: `id-${string}`): number => x.length, made: any = String(cell.value) + "id"; console.log(coded("id-1"), coded(made));
const by = (x: bigint, k = 2n): bigint => x * k, any_: any = by; console.log(by(1n), by(1n, 3n)); try { any_(1n, 2); } catch { console.log("no"); }
