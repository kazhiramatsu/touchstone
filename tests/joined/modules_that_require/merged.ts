import { A, say } from "./plain.ts";
say("merged");
class Money { constructor(readonly kept: A) {} }
namespace Money { export interface Rate { by: number } export function of(m: Money): A { return m.kept; } }
export = Money;
