// open: 6:45, 6:86, 10:7, 11:13, 22:70, 22:103, 29:80, 29:113, 137:5
// What the library asks of an error, and when: for its name and its message where its stack is read, and for all that is
// in what stands there instead where it is shown.
class A { a: string = "a"; }
class B { b: string = "b"; }
const tell = (what: string): any => { const x: A = new B() as any; console.log(what, x.a); return what; };

// the options may be a function or a class too
class Options { static cause: any = new B(); }
const why: A = (new Error("m", Options as any) as any).cause;
console.log(why.a, (why as any) instanceof B);

// the first line of the stack is made when the stack is read
class Named extends Error { override get name(): any { return tell("name"); } override set name(_: any) { } }
const named: any = new Named("m");
console.log("made", typeof named.stack);
const plain: any = { get message(): any { return tell("message"); } };
Error.captureStackTrace(plain);
console.log("captured", typeof plain.stack);

// what is no text in the place of one
class Sized extends Map<any, any> { override get size(): any { const x: A = new B() as any; seen.push(x.a); return 1; } }
const seen: any[] = [];
class Shown extends Error { get stack(): any { return new Sized([[1, 2]]); } set stack(_: any) { } }
const shown: any = new Shown("m");
delete shown.stack;
console.log(String(shown), typeof shown.stack);
console.log(shown);
class Long extends Error { override message: any = { get length(): any { const x: A = new B() as any; seen.push(x.a); return 3; }, toString(): string { return "Error"; } }; }
const long: any = new Long();
long.stack = "Error: short";
console.log(long);
console.log(seen.length > 0, seen.every((x) => x === undefined));
