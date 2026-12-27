// no rule: 5:19, 6:1, 6:17, 6:34
// What stands under "__proto__" is a prototype, whoever makes the name: `String`, the text of an object, or that of an array.
class A { a = 1; }
const base: any = { x: new A() }, k = String("__proto__"), box: any = { toString: () => "__proto__" }, list: any = []; list["push"]("__proto__");
const o1: any = { get [k](): any { return base; } }, o2: any = {}, o3: any = {}, o4: any = {};
o2[box] = base; o3[list] = base; o4[k] = base;
console.log(typeof o1, o2.x as A, o3.x as A, o4.x as A);
