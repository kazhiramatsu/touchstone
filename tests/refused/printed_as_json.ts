// no rule: 7:1, 8:1, 11:1, 12:1, 13:1, 16:13, 17:13, 18:13
// `%j` runs an object's `toJSON`, and so does a text nobody knows.
class A { a = "a"; }
class B { b = "b"; toJSON(): string { out += String((this as unknown as A).a); return "b"; } }
let out = "";
const format = "%" + "j";
console.log("%j", new B());
console.log(format, new B());
console.log("a text", new B());           // no format: nothing of it runs
console.log(1, new B(), out);
console.log("%" + "j", new B());
console.log(out && "%j", new B());
console.log(String("%j"), new B());
// `JSON.stringify` asks for them too, of what it is given and of all that this holds
const held: any = new B();
console.log(JSON.stringify(held));
console.log(JSON.stringify({ held }));
console.log(JSON.stringify([held], undefined, 2));
