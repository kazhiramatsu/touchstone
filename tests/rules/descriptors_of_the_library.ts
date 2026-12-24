// open: 5:14, 10:5
// What a descriptor gives of an accessor that the library has put on its own object is a function of its own.
class A { a = 1; }

function use(x: A) {
  console.log("in use:", x instanceof A, typeof x, x);
}

const d = Object.getOwnPropertyDescriptor(new Error("hi"), "stack");
use(d?.get as unknown as A);
// in part: 9:7, 10:5
