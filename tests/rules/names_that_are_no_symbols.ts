// open: 
// A function that an object has under a text, or under a number, is not what Node calls to show it, whatever makes the name.
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const by: any = { }, list: any[] = [], texts: any[] = ["a".trim(), 1 + 1];
by[texts[0]] = () => { used(new B() as any); };
by[texts[1]] = () => { used(new B() as any); };
list[1 + 1] = () => { used(new B() as any); };
console.log(by); console.log([by]); console.log(list);
