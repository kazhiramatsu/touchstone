// open: 10:33, 11:33, 12:37, 13:42, 14:30, 15:43, 16:30, 17:33, 19:39, 22:44, 23:34, 23:66, 25:70, 27:51, 29:75
// Conditions that look like a test and are none, and tests that say the opposite. In each line the cast is wrong for what
// passes, and would count as right if more were read into the condition than it says.
class A { kind: string = "a"; n: number = 1; }
class B { kind: string = "b"; n: number = 2; b: string = "b"; }
const both: any[] = [new A(), new B()], yes: any = 1, no: any = 0, seen: string[] = [];
const mine: any = { isArray: (v: any): boolean => !Array.isArray(v) };
const at = (line: number, v: any): void => { seen.push(line + ":" + (v instanceof A ? "A" : v instanceof B ? "B" : typeof v)); };
for (const x of both) {
  if (+(x instanceof A)) at(10, x as B);                           // `+` is no `!`
  if (-(x instanceof A)) at(11, x as B);
  if (x.n <= 1) void 0; else at(12, x as A);                       // no test for equality
  if (x.kind == "a") void 0; else at(13, x as A);
  if (x.kind !== "a") at(14, x as A);                              // the other way round
  if (x.kind === "a") void 0; else at(15, x as A);
  if ("a" !== x.kind) at(16, x as A);
  if (!(x.kind !== "a")) at(17, x as B);
  if (yes && x.kind === "a" && yes) at(18, x as A);                // (right: what the others let through is not known)
  if (!(x instanceof A) || no) at(19, x as B); else at(19, x as A);      // (right, both: but `no` might have been what was true)
}
for (const y of [new A(), [1]] as any[]) {
  if (mine.isArray(y)) void 0; else at(22, y as A);                // not the library's
  if (y instanceof Array) at(23, y as unknown as A); else at(23, y as A);       // (the second is right: nobody knows what the library's class holds)
}
for (const z of ["kind", new A()] as any[]) if ("kind" === z) at(25, z as A);        // not `in`
let w: any = new A();
switch (w.kind) { case (w = new B(), "a"): at(27, w as A); }       // assigned between the test and what follows it
w = new A();
switch (w.kind) { case "a": at(29, w as A); w = new B(); case "c": at(29, w as A); }      // and while it falls through
console.log(seen.join(" "));
