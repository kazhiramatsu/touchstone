// open: 5:100, 9:15, 10:15, 11:15, 12:15, 13:17, 14:16, 19:44, 20:22, 21:27, 22:23, 22:24, 23:23, 24:22, 30:7, 31:7, 33:13, 33:14, 36:13, 38:14, 39:21, 39:45, 40:13
// tested: 33:14, 38:32, 39:28, 41:16, 43:17; throws: 5:100, 9:15, 10:15, 11:15, 12:16, 13:17, 14:16, 19:44, 20:22, 21:28, 22:29, 23:31, 24:22, 30:7, 31:7, 36:13
// Where `x!` is undefined or null and something is read from it, stored in it or deleted from it, or it is gone through or taken apart, JavaScript throws by
// itself: `--tested-casts` puts no test there and says that it may. What is only handed on (`return x!`) is tested.
class A { n = 1; #own = 2; m(): number { return this.n; } same(x: A | undefined): boolean { return x!.#own === this.#own; } }
const xs: (A | undefined)[] = [new A(), undefined], some = (i: number): A | undefined => xs[i];
const threw = (f: () => unknown): void => { try { console.log(f()); } catch (e) { console.log(e instanceof TypeError); } };
for (const i of [0, 1]) {
  threw(() => some(i)!.n);
  threw(() => some(i)!.m());
  threw(() => some(i)!["n"]);
  threw(() => (some(i)!!).n);
  threw(() => { some(i)!.n = 2; return 0; });
  threw(() => (some(i)!.n += 2));
  threw(() => new A().same(some(i)));
}
const list = (n: number): number[] | undefined => (n ? [1, 2] : undefined), pair = (n: number): { a: number; b?: number } | null => (n ? { a: 1, b: 2 } : null);
for (const n of [1, 0]) {
  threw(() => { let s = 0; for (const x of list(n)!) s += x; return s; });
  threw(() => [0, ...list(n)!].length);
  threw(() => Math.max(...(list(n)!)));
  threw(() => { const [a] = list(n)!; return a; });
  threw(() => { const { a } = pair(n)!; return a; });
  threw(() => delete pair(n)!.b);
}
// (what is worked out before it throws has run: what it has stored is seen)
const none = (): { [k: string]: string } | undefined => undefined;
let r: string | number = 1;
const key = (): string => { r = "key"; return "a"; };
try { none()![key()] = "b"; } catch { const q: string | number = r; console.log(q); }
try { none()!["a"] = ((r = "stored"), "b"); } catch { const q: string | number = r; console.log(q); }
// (a cast says of it that it is one, and in a chain nothing throws)
threw(() => (some(1)! as A).n);
const box: { a?: { b?: number } } = {};
threw(() => box?.a!?.b);
threw(() => (box?.a)!.b);
// (nothing throws where it is only handed on)
const kept = (i: number): A => some(i)!;
threw(() => { const a: A = some(1)!; return a.n; });
threw(() => kept(1).n);
threw(() => `${some(1)!}`);
const which = (i: number): number | undefined => (i ? undefined : 0);
threw(() => [7][which(1)!]);
export {};
