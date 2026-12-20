// open: 
// A function that nobody calls may have in it what there is no rule for.
class A { a: string = "a"; never(): any { return 1; } }
function never(o: any, ...rest: any[]): any { for (var k in o) { } const { a } = o; return [k, a, rest, new A().a]; }
const nor = async ({ a }: any): Promise<any> => { await a; return k; }; var k: any;
class Below extends A { override a = "b"; never(): any { return super.never(); } } console.log(new Below().a);
void never; void nor; console.log(typeof never, new A().a);
function round(): any { class C extends D { c: A | undefined; constructor() { super(); } m() { return 1; } } class D extends C { m() { return 2; } } return new C().c; } void round;

/* told:
the program: 14 goals, 4 proved, 10 never reached
*/
