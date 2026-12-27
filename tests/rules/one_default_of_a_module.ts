// open: 4:1, 4:48
// What a module gives as its default is a value of its own, though nobody in it has a name for that.
class A { a = 1; }
export default { right: (a: A): A => a, wrong: 1 as any as A, now: ((x: any): A => x)(new A()) };
