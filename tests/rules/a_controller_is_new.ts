// `new AbortController()` gives a new object of the library's, and none that the program has handed out before.
class B { b = 2; }
(globalThis as any).kept = new B();
const c: AbortController = new AbortController(), other: unknown = c;
if (other instanceof B) { const never: string = other as any; console.log(never); }
console.log(c.signal.aborted);
// in part: 4:7, 6:13
