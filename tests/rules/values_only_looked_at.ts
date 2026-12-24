// open: 14:7, 16:64, 19:28, 21:74, 27:34, 27:85, 29:49, 29:63, 29:64
// What looks at a value and turns nothing into a primitive, and what gives a value that holds nothing of the program's. A
// `Quiet` that is converted after all would open the casts in its methods.
class A { a: string = "a"; }
class Quiet { toString(): string { return (this as unknown as A).a; } valueOf(): any { return (this as unknown as A).a; } }
const quiet: any = new Quiet();
console.log(Number.isInteger(quiet), Number.isSafeInteger(quiet), Number.isNaN(quiet), Number.isFinite(quiet), Object.is(quiet, quiet), Array.isArray(quiet), Boolean(quiet));
console.log(typeof quiet, !quiet, quiet === quiet, quiet !== 1, quiet == null, undefined != quiet, quiet instanceof A, "x" in quiet);
console.log(Number.isInteger(5), [quiet].includes(quiet), [quiet].indexOf(quiet), [quiet].length, quiet?.missing, Date.now() > 0, Number.isFinite(1 / 3));
// a bigint, a regular expression, the names of an object's properties
const big: any = 5n, pattern: any = /a(b)?/g, names: string[] = Object.keys({ x: 1, y: quiet });
console.log(typeof (big + 1n), big === 5n, pattern.test("ab"), typeof pattern.exec("ab"), names.join());
// `satisfies` says nothing of the value
void (quiet satisfies unknown as A);
// an element that is missing reads as undefined
const holes: any[] = [, new A()]; for (const h of holes) void (h as A);
// an array, or not
for (const v of [[new Quiet()], new A()] as any[]) {
  void (Array.isArray(v) ? v as unknown as A : v as A);
  if (!Array.isArray(v)) void (v as A);
  if (!Array.isArray(v)) continue; else if (v.length === 0) break; void (v as unknown as A);
}
// @ts-expect-error: nothing is no array
if (Array.isArray()) void quiet; else void (quiet as Quiet);
// `this` is undefined in a module, also in an arrow function, and can be what a tag is compared with
const top = (): unknown => this, tagged: any = { kind: undefined, held: quiet };
if (tagged.kind === top()) void (tagged.held as A); if (tagged.kind === this) void (tagged.held as A);
// a library's answer is none of the program's, and an error's fields are not either
try { (undefined as any).x; } catch (e) { void (e as A); void (e as Error).message; }
