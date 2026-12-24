// open: 5:18, 6:22, 7:26, 8:27, 9:22, 10:22, 11:25, 12:27, 13:25, 14:24, 15:25, 16:28, 17:28, 18:32, 19:24, 19:75, 20:26, 20:77, 21:24, 21:75
// The text and each position can be made by the program. The same goes for a text behind a spread.
class A { a = 0; }
const s = "abc";
console.log(s.at(new class { valueOf() { return 0; } }() as any), s.at(9));
console.log(s.charAt(new class { valueOf() { return 0; } }() as any));
console.log(s.charCodeAt(new class { valueOf() { return 0; } }() as any));
console.log(s.codePointAt(new class { valueOf() { return 0; } }() as any), s.codePointAt(9));
console.log(s.concat(...[new class { toString() { return "x"; } }() as any]));
console.log(s.repeat(new class { valueOf() { return 1; } }() as any));
console.log(s.normalize(new class { toString() { return "NFC"; } }() as any));
console.log(s.padStart(4, new class { toString() { return "x"; } }() as any));
console.log(s.padEnd(4, new class { toString() { return "x"; } }() as any));
console.log(s.slice(0, new class { valueOf() { return 1; } }() as any));
console.log(s.substr(0, new class { valueOf() { return 1; } }() as any));
console.log(s.substring(0, new class { valueOf() { return 1; } }() as any));
console.log(s.indexOf("b", new class { valueOf() { return 1; } }() as any));
console.log(s.lastIndexOf("b", new class { valueOf() { return 1; } }() as any));
console.log(s.includes(new class { toString() { return "b"; } }() as any, new class { valueOf() { return 0; } }() as any));
console.log(s.startsWith(new class { toString() { return "a"; } }() as any, new class { valueOf() { return 0; } }() as any));
console.log(s.endsWith(new class { toString() { return "c"; } }() as any, new class { valueOf() { return 3; } }() as any));
const it = "🌿 "[Symbol.iterator]();
console.log(it.next().value, it[Symbol.iterator]() === it, [...it], " x ".trimLeft(), " x ".trimRight(), new A().a);
// in part: 22:7, 23:13, 23:30, 23:64
