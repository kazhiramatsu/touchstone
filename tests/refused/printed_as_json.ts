// no rule: 7:1, 8:1
// `%j` runs an object's `toJSON`, and so does a text nobody knows.
class A { a = "a"; }
class B { b = "b"; toJSON(): string { out += String((this as unknown as A).a); return "b"; } }
let out = "";
const format = "%" + "j";
console.log("%j", new B());
console.log(format, new B());
console.log("a text", new B());           // no format: nothing of it runs
console.log(1, new B(), out);
