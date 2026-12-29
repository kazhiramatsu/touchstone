// open: 5:23, 6:25
// The library's `slice` runs what turns its argument into a number, also where a class of the program has a `slice` and nothing is read by an index.
class Part { text = "a"; slice(n: number): number { return n; } }
let out = "";
try { void JSON.parse({ toString() { out += "1 "; return "1"; } } as any); } catch { }
try { void [1].slice(0, { valueOf() { out += "2 "; return 1; } } as any); } catch { }
console.log(new Part().text, out);
export {};
