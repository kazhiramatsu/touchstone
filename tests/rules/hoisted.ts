// open: 9:44, 9:43, 15:56, 15:55
// A function declaration is there from the start of its block: what was tested above its text says nothing inside it.
class P { id = 0; }
class A extends P { kind = "a"; a = "a"; }
class B extends P { kind = "b"; b = "b"; }
function early(p: P): string {
  const before = read();
  if (!(p instanceof A)) return before;
  function read(): string { return String((p as A).a); }
  return String((p as A).a);
}
function clauses(p: A | B): string {
  switch (p.kind) {
    case "a": return read();
    case "b": function read(): string { return String((p as B).b); }
  }
  return "";
}
function inside(p: P): string {
  if (p instanceof A) {
    return read();
    function read(): string { return String((p as A).a); }      // its block is entered after the test
  }
  return "";
}
function arrow(p: P): string {
  if (!(p instanceof A)) return "";
  const read = (): string => String((p as A).a);                // made after the test
  return read();
}
console.log(early(new B()), clauses(new A()), clauses(new B()), inside(new A()), arrow(new A()), inside(new B()), arrow(new B()));
