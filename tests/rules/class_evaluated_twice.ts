// open: 13:9, 13:13
// A class of a function is another class at each call: an instance of the last call's Local is no instance of this
// one's, so the test that let it through does not say that x is no Local.
class Base { id = 0; }
class Other extends Base { o = 1; }
const seen: unknown[] = [];
function make(x: Base | undefined): Base {
  class Local extends Base { name = "local"; }
  if (x instanceof Local) { seen.push("mine"); return x; }
  if (x === undefined) return new Local();
  if (x instanceof Other) return x;
  // a Local of another call is what is left
  const o = x as Other;
  seen.push(o === x);
  return new Local();
}
make(make(undefined));
make(new Other());
console.log(seen.join());
// (however often)
const again = (v: any): Base => { class Each extends Base { v = v; } return new Each(); };
for (const v of [again(0), again(1), again(2), again(3), again(4), again(5), again(6), again(7)]) console.log(v.id);
