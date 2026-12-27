import { A, B, say } from "./plain.ts";
let it = new B() as A | B;
say(it.constructor.name);
export = it;
function later(): void { it = new A(); }
