// open: 7:46, 8:7, 8:29, 8:70, 9:9, 9:24, 10:3, 12:7, 12:35, 12:64, 12:104, 13:79, 13:113, 13:142, 14:12, 14:33, 14:43, 15:3, 16:49, 16:70, 17:7, 17:38, 17:90, 17:128
// What is said of a value that came through a collection or a pattern: by the place where it was taken out, and nothing of
// how the collection is written here.
class A { a: string = "a"; }
class B { b: string = "b"; }
const bad: any = new B();
const m: Map<any, A> = new Map(); m.set(bad, bad);
const value: A = m.get(1)!, key: A = [...m.keys()][0]; for (const [, v] of m) void v;
const { held, list:   [first],
  none = bad }: { held: A; list: A[];
  none?: A } = { held: bad, list: [bad] };
const pair: A = [...m][0] as any, each: A = m.values() as any, all: A = (m.values() as any).toArray(), map: A = m as any;
class L { [Symbol.iterator](): any { return [1][Symbol.iterator](); } } const l: L = bad; try { for (const x of l) void x; } catch { } try { l[Symbol.iterator](); } catch { }
m.forEach((v, k, of) => { const x: A = k, y: A = of as any; void [v, x, y]; });
(({ a,   b }: A & { b?: 1 }): void => { })(bad);
const n: Map<any, any> = new Map([["k", bad]]), got: A = n.get("k"), copied: A = (n.values() as any).toArray()[0];
const deep: A = [...[...[bad]]][0]!, helper: A = (n.values() as any).map((x: any) => x), step: A = (n.values() as any).next(), chain: A = new Set([...n.values()]).values().next().value;

/* told:
the program: 28 goals, 1 proved, 3 never reached, 24 open

  7:46  the argument `value` has to be A
      it can be B
        made 6:18, `bad` 6:7
      and so are open: the variable `value` 8:7; the variable `v` 8:70; the parameter `v` 14:12

  13:79  the variable `l` has to be L
      it can be B
        made 6:18, `bad` 6:7
      and so are open: the object of `[Symbol.iterator]()` 13:113; the object of `[Symbol.iterator]()` 13:142

  8:29  the variable `key` has to be A
      it can be B
        made 6:18, `bad` 6:7, a key 8:39, a value 8:39, an element 8:38

  9:9  the variable `held` has to be A
      it can be B
        made 6:18, `bad` 6:7, kept in .held 9:9

  9:24  the variable `first` has to be A
      it can be B
        made 6:18, `bad` 6:7, an element 9:24

  10:3  the variable `none` has to be A
      it can be B
        made 6:18, `bad` 6:7

  12:7  the variable `pair` has to be A
      it can be an array that the library makes
        made 12:18, a value 12:18, an element 12:17

  12:35  the variable `each` has to be A
      it can be an iterator of the library's
        made 12:45

  12:64  the variable `all` has to be A
      it can be an array that the library makes
        made 12:73

  12:104  the variable `map` has to be A
      it can be Map
        made 7:24, `m` 7:7

  14:33  the variable `x` has to be A
      it can be B
        made 6:18, `bad` 6:7, a key 14:33, `k` 14:15

  14:43  the variable `y` has to be A
      it can be Map
        made 7:24, `m` 7:7, `of` 14:18

  15:3  the parameter `{ a, b }` has to be A
      it can be B
        made 6:18, `bad` 6:7

  16:49  the variable `got` has to be A
      it can be B
        made 6:18, `bad` 6:7, an element 16:58, a value 16:58

  16:70  the variable `copied` has to be A
      it can be B
        made 6:18, `bad` 6:7, an element 16:82, a value 16:82, an element 16:82

  17:7  the variable `deep` has to be A
      it can be B
        made 6:18, `bad` 6:7, an element 17:22, an element 17:18, an element 17:17

  17:38  the variable `helper` has to be A
      it can be an iterator of the library's
        made 17:50

  17:90  the variable `step` has to be A
      it can be an object that the library makes
        made 17:100

  17:128  the variable `chain` has to be A
      it can be B
        made 6:18, `bad` 6:7, an element 17:148, a value 17:148, an element 17:139, a value 17:139
*/
