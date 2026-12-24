// open: 8:64
// What a descriptor gives for an accessor is the function that stands there, with all that it has, also where the library has made
// that.
import fs from "node:fs";
class A { a = 1; }
const from: any = fs, which = ["real", "path"].join(""), o: any = { };
Object.defineProperty(o, "k", { set: from[which], configurable: true });
const set: any = Object.getOwnPropertyDescriptor(o, "k")!.set, x: A = set.native;
console.log(typeof x, set === from[which]);
// in part: 8:18
