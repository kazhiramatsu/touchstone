// no rule: lib.ts:3:17
// What starts the program waits for its first module, and so calls a `then` that this exports, with the exports for `this`.
import { A, B } from "./lib.ts";
export const held: any = new B();
export { then } from "./lib.ts";
void A;
