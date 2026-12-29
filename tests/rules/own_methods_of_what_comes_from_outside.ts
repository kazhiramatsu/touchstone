// open: 3:11, 5:45, 6:60, 7:97
// The program can put a method of its own on something from outside, under a name that the library's things have: that one is called then.
class A { a = 1; }
const stream = (): any => new Blob([]).stream();
const on = stream(); on.on = () => 5; const n: undefined = on.on(); console.log(n);
const mapped = stream(); mapped.map = () => new A(); const xs: unknown[] = mapped.map((x: unknown) => x); console.log(xs);
const sorted = stream(); Object.defineProperty(sorted, "sort", { value: () => new A() }); const s: undefined = sorted.sort(); console.log(s);
