// open: 20:36, 20:66, 23:18, 23:24, 23:44, 24:7, 24:30, 24:44, 24:63, 25:22, 25:42, 26:10, 26:11, 27:29, 27:49, 28:26, 29:43, 31:23, 31:43, 34:18, 34:45, 36:12, 36:13, 36:48, 37:18, 37:24, 37:44, 38:12, 38:13, 39:19, 39:30, 39:55, 39:70, 40:13, 40:14, 41:20, 41:26, 41:46, 41:56, 42:14, 42:15, 44:19, 44:25, 44:45, 45:22, 47:17, 47:23, 47:29, 47:49, 48:11, 48:12, 54:24, 54:44, 55:16, 55:53, 56:54, 59:29, 59:30, 60:15
// in part: 20:48, 20:76
// What a list hands over by a spread, by `apply` or by a bound function comes to the parameters in the order of the list. Where the list may be
// shorter than it says, or is no array, a parameter may get nothing.
class A { readonly a = 1; }
class B { readonly b = 1; }
const a = new A(), b = new B(), seen: string[] = [];
const see = (x: unknown): void => { seen.push(x === undefined ? "nothing" : x instanceof A ? "A" : x instanceof B ? "B" : typeof x); };
// a list whose length is known, handed over in every way
function pair(x: A, y: B): void { const p: A = x, q: B = y; see(p); see(q); }
const ab: [A, B] = [a, b];
pair(...ab); pair.apply(null, ab); pair.call(null, ...ab); pair.bind(null, ...ab)(); Reflect.apply(pair, null, ab);
pair.bind(null, a)(b); pair.bind(null)(a, b); pair.bind(null, a).call(null, b); pair.bind(null, a).apply(null, [b]);
class Pair { constructor(readonly x: A, readonly y: B) {} }
class Below extends Pair { constructor() { super(...ab); } }
see(new Pair(...ab).y); see(new Below().x);
// what is more than the parameters goes to the one that takes the rest
function more(x: A, ...ys: B[]): void { const p: A = x; see(p); for (const y of ys) { const q: B = y; see(q); } }
more(a, ...[b, b]); more(...ab); more.apply(null, ab); more.bind(null, a)(b, b);
function count(x: A): void { const n: number = arguments.length, last: B = arguments[1]; see(x); see(n); see(last); }
(count as (x: A, y: B) => void)(...ab);
// a list that is made shorter, and one that says that it has more than it has
function shorter(x: A, y: B): void { const q: B = y; see(q); }
const less: [A, B] = [a, b]; less.length = 1 as 2; shorter(...less);
function lying(x: A, y: B): void { const q: B = y; see(q); }
lying(...([a] as unknown as [A, B]));
function lyingToApply(x: A, y: B): void { const q: B = y; see(q); }
lyingToApply.apply(null, [a] as unknown as [A, B]);
function toFew(x: A, y?: B): void { const q: B = y!; see(q); }
toFew.bind(null, a)();
function toLess(x: A, y: B): void { const q: B = y; see(q); }
(toLess.bind(null) as (x: A) => void)(a);
// a list whose length nobody knows, a set, a text and what a generator gives
function fromAny(x: A, y?: A): void { const q: A = y!; see(q); }
const list: A[] = []; for (let i = 0; i < 1; i++) list.push(a);
fromAny(...(list as [A])); fromAny.apply(null, list as [A]);
function fromSet(x: A, y: A): void { const q: A = y; see(q); }
fromSet(...(new Set([a]) as unknown as [A, A]));
function fromText(x: string, y: string): void { const p: string = x, q: string = y; see(p); see(q); }
fromText(...("x" as unknown as [string, string]));
function fromSteps(x: A, y: B): void { const p: A = x, q: B = y; see(p); see(q); }
fromSteps(...((function* () { yield a; yield b; })() as unknown as [A, B]));
// and something like a list, which `apply` takes as well
function fromLike(x: A, y: A): void { const q: A = y; see(q); }
fromLike.apply(null, { length: 1, 0: a } as unknown as [A, A]);
// two of them, of which the first may be of any length
function second(x: A, y: B, z: B): void { const q: B = y; see(q); }
second(...(list as [A]), ...[b, b] as [B, B]);
// and what a function takes with a rest whose type tells its elements apart, and hands on
const on = (...args: [A, B]): void => pair(...args); on(a, b);
const onNamed = (...args: Parameters<typeof pair>): void => { pair(...args); pair.apply(null, args); }; onNamed(a, b);
const onTaken = (...[x, y]: [A, B]): void => pair(x, y); onTaken(a, b);
const onMore = (...args: [A, ...B[]]): void => more(...args); onMore(a, b, b);
function onToFew(x: A, y: B): void { const q: B = y; see(q); }
const fewer = (...args: [A, B]): void => onToFew(...args); (fewer as (x: A) => void)(a);
const optional = (...args: [A, B?]): void => { const q: B = args[1]!; see(q); }; optional(a);
// what is behind the parameters that a type tells of still comes to the function, and so does what a bound one has from a list of any length
function told(x: A, y?: B): void { see(x); see(y); }
(told as (x: A) => void)(...(ab as unknown as [A]));
function late(x: A, y?: A): void { see(x); see(y); }
late.bind(...([null, a, a] as [null, ...A[]]))();
console.log(seen.join());
