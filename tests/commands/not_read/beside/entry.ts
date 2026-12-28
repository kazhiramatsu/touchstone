// A module that is not read, for it is JavaScript, may import those of the program in its turn, and what it hands over there is anything.
import "./back.js";
import { A, take } from "./things.ts";
console.log(take(new A()), typeof A.prototype, new A().m());
