import { A, B, say } from "./plain.ts";
say("func");
function add(x: A, y: A): A { return x.a > 1 ? x : y; }
namespace add { export const other = new B(); }
export = add;
