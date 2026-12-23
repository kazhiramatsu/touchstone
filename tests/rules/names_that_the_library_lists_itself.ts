// open: 7:54
// A text that is made of `"__proto__"` is nothing that the library takes from it when it lists the names of a thing.
class A { a = 1; }
const k: any = "__proto__", by: any = { a: new A() };
console.log(String(k).length);
console.log(Object.getOwnPropertyNames(by).length);
const d: any = Object.getOwnPropertyDescriptors(by), z: A = d.a.value; console.log(z);
export { };
