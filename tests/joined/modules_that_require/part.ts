import { A } from "./plain.ts";
namespace Outer.Inner { export function pass(x: A): A { return x; } }
export = Outer.Inner;
