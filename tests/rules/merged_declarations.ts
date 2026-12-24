// open: 7:6, 11:6, 12:84, 15:6, 15:11, 17:6, 19:59, 20:79, 22:69
// One name with several declarations: what is there at run time counts, whichever stands first.
class A { a: string = "a"; }
class B { b: string = "b"; }
const good: any = new A(), bad: any = new B(), show = (x: any): void => { console.log(typeof x); };
interface Made { extra?: any } class Made { own: any = bad; }
show(new Made().own as A); show(new Made() as Made);
declare interface Shown { extra?: any } class Shown { own: any = good; }
show(new Shown().own as A); show(new Shown() as Shown);
declare function Called(x: number): Called; class Called { own: any = bad; }
show(new Called().own as A); class Below extends Called { } show(new Below() as Called);
interface Twice { given: any } class Twice { constructor(public given: any) { show(given as A); } } new Twice(bad);
// @ts-expect-error: one of them is only declared
declare function over(x: number): any; function over(x: any): any { return x; }
show(over(bad) as A);
declare var twice: any; var twice: any = bad;
show(twice as A);
// a variable of the body under a parameter's name is the parameter; `var` twice is one variable
function body(x: any): any { var x: any; return x; } show(body(bad) as A);
function again(): any { var y: any = good; var y: any = bad; return y; } show(again() as A);
// a `var` in the block of a `catch` is the function's
try { throw good; } catch (e) { var left: any = bad; void e; } show(left as A);
for (var none of [] as any[]); show(none); for (var c of "" as any); show(c);
