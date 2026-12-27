// open: 8:35, 8:77
// An accessor hides a method in a class that is made below one of several: what calls the method on `this` in the class above gets what the accessor gives.
class Other { }
class Base {
  step(i: number): number { return i + 1; }
  run(xs: readonly string[]): number {
    let i = 0, s = 0;
    while (i < xs.length) { const x: string = xs[i]; i = this.step(i); s += x.length; }
    return s;
  }
}
const mix = (first: boolean): any => { const P: any = first ? Other : Base; return new class extends P { get step(): (i: number) => number { return () => -1; } }(); };
mix(true); console.log(new Base().run(["a", "b"]));
try { mix(false).run(["a", "b"]); } catch (e) { console.log(e instanceof TypeError); }
