// open: 8:33, 16:33
// As in hoisted.ts, where what is tested is a constant of the module.
class A { a = "a"; }
class B { b = "b"; }
const p: any = new B(), out: any[] = [];
function early(): any {
  const before = read();
  function used(): void { const q: A = p; out.push(q); }
  if (!(p instanceof A)) return before;
  function read(): any { return used(); }
  return p;
}
function above(): any {
  const before = read();
  if (!(p instanceof A)) return before;
  function read(): void { const q: A = p; out.push(q); }
  return p;
}
function inside(): void {
  if (p instanceof A) { read(); function read(): void { const q: A = p; out.push(q); } }
}
early(); above(); inside();
