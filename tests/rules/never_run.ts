// open: 
// A function that nobody calls may have in it what there is no rule for.
class A { a: string = "a"; never(): any { return 1; } }
function never(o: any, ...rest: any[]): any { for (var k in o) { } const { a } = o; return [k, a, rest, new A().a]; }
const nor = async ({ a }: any): Promise<any> => { await a; return k; }; var k: any;
class Below extends A { override a = "b"; never(): any { return super.never(); } } console.log(new Below().a);
void never; void nor; console.log(typeof never, new A().a);

/* told:
the program: 7 goals, 4 proved, 3 never reached
*/
