// open: 9:6
// A text of which nobody knows more may name a method of every array, and nothing else here does.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B(), name: string = ["m", "ap"].join("");
const methods: any = [];
methods[name] = () => there;
used(methods.map((x: any) => x));
