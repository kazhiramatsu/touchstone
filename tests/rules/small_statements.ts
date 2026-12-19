// open: 23:14, 23:13, 26:21, 26:20, 31:18, 31:17, 35:69
// Statements and members that do little, so that nothing is made of them that they do not do.
;
interface Named { name?: string; again?(): void }
abstract class Shape implements Named {
  abstract area(): number;
  abstract readonly side: number;
  name?: string;
  optional?(): void;
  perhaps?(): number { return 1; }
  scale(by: number): number; scale(by: string): number;
  scale(by: any): number { return this.area() * by; };
  [other: string]: any;
}
class Square extends Shape { constructor(); constructor(side: number); constructor(readonly side: number = 2) { super(); } area(): number { return this.side ** 2; } }
class A { a: string = "a"; }
const shape: Shape = new Square(), wrong: any = new Square(3);
console.log(shape.area(), shape.scale(2), shape.scale("3"), shape.name, shape.optional?.(), shape.perhaps?.(), (shape as any).again?.());
// a loop that takes its variables from outside it, and one whose variable is there afterwards
let i: any, each: any = new A();
for (i = 0; i < 2; i++);
for (each of [new A(), wrong]) ;
console.log((each as A).a);
for (var left of [new A(), wrong]);
// (undefined before, and the last element after)
console.log(String((left as A).a));
// every way out of a function in one `if`
function out(x: any): string {
  if (x instanceof A) { if (x.a === "b") return "b"; else throw x; } else if (x === undefined) { return "nothing"; }
  else for (;;) { break; }
  return String((x as A).a);
}
try { console.log(out(undefined), out(wrong)); out(new A()); } catch (e) { console.log("thrown"); }
// a default export without a name is there and is never called here
export default function (x: A): unknown { return x; }; const same = (x: any): A => x; console.log(same(wrong) === wrong);
