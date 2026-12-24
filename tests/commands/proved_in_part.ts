// What the library makes is an object of the library's, and no more is known of it.
const on: PropertyDescriptor = Object.getOwnPropertyDescriptor({ a: 1 }, "a")!;
console.log(typeof on);
