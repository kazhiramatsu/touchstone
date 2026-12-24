// open: 5:7, 5:12, 6:13, 6:13, 10:46, 10:47
// Places that the comparison with Node has to reach as well: every link of an optional chain, and what a clause asks for.
class A { a: number = 1; next: A | undefined; list: any[] = [1, 2]; me(): A { return this; } none(): any { return undefined; } }
let xs: A[] | undefined = [new A()]; const no: any = undefined, a: any = new A(), say = (): any => { console.log("said"); return "a"; };
const ys = xs?.map((x) => x).reverse();
console.log(ys?.[0]?.a, a?.list.slice().length, a?.me().list.map((x: any) => x).reverse()[0], a?.list?.[1], a?.a!.toFixed(1));
// nothing behind the place where it ends is run, and what is called keeps its object
console.log(no?.a.b.c, no?.[say()], no?.a(say()), a.next?.me().a, a.missing?.(say()).b, a.none?.(say()), a?.["me"]().me?.().a, a["me"]?.()?.a);
console.log((a?.me)().a, ((a?.me)!()).a);
try { a?.none().a; } catch (e) { console.log((e as Error).message); }
try { a.a?.(say()); } catch { console.log("no function"); }
switch (1 as number) { case f(): console.log("matched", g()); break; case 2: function f(): number { return 1; } break; default: function g(): number { return 2; } }
// a function that nobody runs may wait in the middle of a chain
const waits = async (x: any): Promise<any> => x?.map(await x)?.a, gives = function* (x: any): any { x?.a(yield 1); }; void waits; void gives;
