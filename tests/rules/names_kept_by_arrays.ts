// open: 11:6, 11:22, 11:35, 12:6, 13:6, 16:30, 17:40, 17:53, 18:6, 23:6, 24:6, 28:44, 29:54, 30:29, 31:42, 33:6, 33:23, 34:6, 35:6, 36:6, 37:47, 38:6, 45:6, 46:6, 47:6, 51:48, 51:66, 53:6, 59:34, 60:54, 62:6
// An array keeps what it is given under a name, as any object does, and apart from its elements.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B(), right: any = new A();

// each under its name, and none of them among the elements
const xs: any = [new A()];
xs.right = right; xs.wrong = there; xs["said"] = there;
used(xs.right); used(xs[0]); used(xs.none);
used(xs.wrong);
used(xs.said);
for (const x of xs) used(x);
for (const x of [...xs, ...xs.slice(), ...xs.map((x: any) => x), ...xs.concat(xs)]) used(x);
((...given: any[]) => { used(given[0]); for (const g of given) used(g); })(...xs);
const [first, ...rest]: any = xs; used(first); used(rest[0]);
used(xs[xs.length - 1]);

// under names that numbers spell are its elements, whatever they look like
const odd: any = [];
odd[-1] = there; odd[0.5] = right;
used(odd["-1"]);
used(odd.none);

// what goes through its names finds them all
const named: any = [new A()]; named.wrong = there;
for (const x of Object.values(named)) used(x);
for (const [, x] of Object.entries<any>(named)) used(x);
for (const k in named) used(named[k]);
for (const k of Object.keys(named)) used(named[k]);
const copied: any = { ...named }, given: any = Object.assign({}, named), apart: any = structuredClone(named);
used(copied[0]); used(given.none);
used(copied.wrong);
used(given.wrong);
used(apart.wrong);
const { wrong, ...others }: any = named; used(others[0]);
used(wrong);

// it may be given one like any object
const defined: any = [];
Object.defineProperty(defined, "wrong", { value: there, enumerable: true });
Object.defineProperty(defined, "right", { value: right });
Reflect.set(defined, "too", there);
used(defined.right);
used(defined.wrong);
used(defined.too);

// a function there is called with the array for `this`
const calls: any = [];
calls.gives = function (this: any): any { used(this.wrong); used(this[0]); return there; };
calls.wrong = there;
used(calls.gives());
calls.gives.call([right]);

// a test of it holds as long as nobody has stored there
const tested: any = [];
if (Math.random() < 2) tested.p = there;
if (tested.p === undefined) used(tested.p);
if (tested.p === undefined) { tested.p = there; used(tested.p); }
delete tested.p;
used(tested.p);
console.log(xs.length, named.length, Object.keys(xs).join());
