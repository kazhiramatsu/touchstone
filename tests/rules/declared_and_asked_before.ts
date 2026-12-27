// open: 5:28, 5:56, 6:27, 8:1, 8:105, 8:148
// A variable that is declared without a value is undefined until something is assigned; `&&=` assigns nothing then, and a `var` is there above its line.
class A { n = 1; }
const seen: unknown[] = [];
function and(): void { let v!: A; v &&= new A(); const got: A = v; seen.push(got); }
function or(): void { let v!: A; v ||= new A(); const got: A = v; seen.push(got); }
function set(): void { let v: A; v = new A(); const got: A = v; seen.push(got); }
function above(xs: A[]): number { for (let k = 0; k < 2; k++) { if (!(i! >= xs.length)) try { seen.push(xs[i!].n); } catch { seen.push("-"); } var i = 0; } return i!; }
and(); or(); set(); above([new A()]);
console.log(seen);
