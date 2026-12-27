// open: 8:1, 8:61, 9:20, 9:33
// first: 8:61, 9:20
// What a list that is spread hands over is asked for where the function takes it: nothing could be written between the
// list and one of its elements, so no run stops there.
class A { a = "a"; }
class B { b = "b"; }
const xs: any[] = [0, 0, 0, 0, 0, new B(), new A()];
function sixth(_a: any, _b: any, _c: any, _d: any, _e: any, f: A): A { return f; }
Promise.try(sixth, ...xs).then((v) => console.log(v));
export {};
