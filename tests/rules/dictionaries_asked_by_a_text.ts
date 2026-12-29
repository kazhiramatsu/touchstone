// open: 6:11, 16:20, 16:27, 25:27, 44:7, 44:22, 44:50, 44:67, 44:94, 44:112, 45:38, 47:7, 47:43, 48:7, 48:52, 48:52, 52:7, 52:11, 52:25, 52:26, 53:7, 53:40, 53:40, 54:7, 54:12, 55:7, 55:38, 55:38, 60:7, 60:13, 61:36, 62:7, 62:17, 63:7, 63:44, 63:68, 63:103, 63:104
// in part: 31:7, 33:7, 38:7, 61:7
// What `o[k]` gives, where k is a text that is made as the program runs: what the object keeps, and what every object has (`toString` and
// five more), but not what has ever gone out. Seen in hono: the routes of a method are looked up in an object, and a method that is called
// "toString" finds a function there. (Each `Function | ...` is all that may be there but for what comes from outside.)
class A { n = 1; }
class Told { said = "gone out"; }
const word = (n: string): string => [...n].join("");
const seen: unknown[] = [];
// (this has gone out: what comes from outside may be it)
queueMicrotask(Object.assign(() => {}, { told: new Told() }));

const plain: Record<string, A> = { a: new A() };
const there: A | Function | undefined = plain[word("a")], every: A | Function | undefined = plain[word("toString")];
if (there instanceof A) seen.push(there.n);
if (every) { const a: A = every as A; seen.push(typeof a); }

// An object without a prototype finds nothing but its own.
const bare: Record<string, A> = Object.create(null);
bare["a"] = new A();
const own: A | undefined = bare[word("a")], none: A | undefined = bare[word("toString")];
if (own) { const a: A = own; seen.push(a.n); }
seen.push(none);
// (a copy of it has a prototype again)
const copy = { ...bare }, again: A | undefined = copy[word("toString")];
seen.push(typeof again);

// What it keeps from outside is there, and what an accessor of its own gives.
const pattern: any = new Blob([]).stream();
const theirs: Record<string, any> = { a: pattern };
const kept: Function | undefined = theirs[word("a")];
const got: Record<string, any> = { get x(): any { return pattern; } };
const given: Function | undefined = got[word("x")];
seen.push(String(kept), String(given));

// A name that no text made as it runs is taken for finds more, where the program spells it.
const which: string = seen.length > 100 ? "a" : "constructor";
const maker: A | Function | undefined = plain[which];
seen.push(typeof maker);

// What every object has can be called as it stands there: with that object for `this`.
type Its = Record<string, () => string>;
const calls: Its = {};
const text: string = calls[word("toString")]!(), itself: string = calls[word("valueOf")]!(), whether: string = calls[word("hasOwnProperty")]!();
const any_: string | boolean | Its = calls[word("isPrototypeOf")]!();
seen.push(text, itself, whether, any_);
const spoken = { mine: 1, toString: () => new A() as unknown as string };
const local: string | boolean | { mine: number } = calls[word("toLocaleString")]!.call(spoken);
seen.push(local);

// All that a function has, and all that an array has, may do anything with what it is given.
const f = Object.assign((x: number) => x, { more: () => "more" }) as unknown as Its;
const called: string | boolean | Its = f[word("call")]!();
const xs = [() => new A()] as unknown as Its;
const last: string | boolean | Its = xs[word("pop")]!();
seen.push(typeof called, typeof last);

// An instance keeps all that it may have, and so does what is no object of the program's: a text, a pattern.
class Keeps { p: any = pattern; }
const its = new Keeps() as unknown as Record<string, A>;
const held: Function | undefined = its[word("p")];
const letters = "abc" as unknown as Record<string, string>;
const cut: string | Function | undefined = letters[word("slice")], signal: A | Function | undefined = (pattern as Record<string, A>)[word("signal")];
seen.push(typeof held, typeof cut, typeof signal);
console.log(seen.length);
