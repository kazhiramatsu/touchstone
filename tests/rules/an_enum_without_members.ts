// An enum that has no members, or none but what every object has, is an object without names of its own.
enum None { }
enum Only { toString }
const x: object = None, y: number = Only.toString;
console.log(x, y);
