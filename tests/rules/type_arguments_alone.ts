// open: 5:67, 13:32, 15:18
// in part: 8:7
// Type arguments behind a function that is not called with them leave nothing when the program runs.
const pair = <A, B>(a: A, b: B): [A, B] => [a, b], given = pair<number, string>, two: [number, string] = given(1, "a"), one: number = two[0];
const texts: [string, string] = (pair<string, string>)("a", "b"), wrong: string = pair<number, number>(1, 2)[0] as any;
console.log(one, texts.join(), wrong);
class Box<T> { constructor(readonly held: T) { } with<K>(k: K): [T, K] { return [this.held, k]; } }
const Numbers = Box<number>, box: Box<number> = new Numbers(1), held: number = box.held, other: Box<string> = new (Box<string>)("a");
class Named extends Box<string> { name(): string { return this.held; } }
class Late extends (Box<boolean>) { is(): boolean { return this.held; } }
console.log(held, other.held.length, new Named("n").name(), new Late(true).is(), box instanceof Numbers);
// What it stands behind is still what the function is called for.
const about = { size: 3, of<T>(this: { size: number }, x: T): [number, T] { return [this.size, x]; } };
const by: number = (about.of<string>)("x")[0], at: number = (about["of"]<string>)("x")[0], alone = about.of<string>;
try { alone.call(undefined as any, "x"); } catch { console.log("no"); }
// And what a test says of it is said of the function.
const maybe = <T>(x: T): T => x, any: any = maybe<string>, same: string = any === maybe<string> ? "same" : "other";
let late: (<T>(x: T) => T) | undefined = Math.random() < 2 ? maybe : undefined;
const said: number = late ? late<number>(1) : 0; late = undefined;
console.log(by, at, same, said, typeof maybe<number>, late);
