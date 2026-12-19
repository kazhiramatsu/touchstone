// open: 
// What is printed first decides what becomes of the rest: only a text can have a `%s` or a `%d` in it, and what comes after
// it may then run an object's `toString`. After anything else an object runs nothing of its own. (What may be a text that
// nobody knows is in refused/printed_as_json.ts.)
class A { a: string = "a"; toString(): string { return String((this as unknown as B).b); } }
class B { b: string = "b"; }
const a: any = new A(), n: any = 1;
console.log(1, a); console.log(true, a); console.log(false, a); console.log(null, a); console.log("a", a);
console.log(-n, a); console.log(!n, a); console.log(typeof n, a); console.log(void n, a); let m: any = 1; console.log(m++, a);
console.log([], a); console.log({}, a); console.log(new B(), a); console.log((n as number) - 1, a);
console.log(n < 1, a); console.log(n <= 1, a); console.log(n > 1, a); console.log(n >= 1, a);
console.log(n == 1, a); console.log(n != 1, a); console.log(n === 1, a); console.log(n !== 1, a);
console.log(n * 1, a); console.log(n / 1, a); console.log(n % 2, a); console.log(a instanceof B, a); console.log("a" in a, a);
console.log(n + "%s" + a.a); console.log();
