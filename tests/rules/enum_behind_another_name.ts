// open: 9:7, 9:11, 11:18, 12:17, 12:18
// The type says that `F` is the enum; what it holds is something else, so `F.Call` is no constant.
enum Kind { Name, Call }
class Node_ { kind: Kind; constructor(kind: Kind) { this.kind = kind; } }
class Name extends Node_ { text = "n"; constructor() { super(Kind.Name); } }
class Call extends Node_ { callee = "f"; constructor() { super(Kind.Call); } }
interface Kinds { Call: Kind; }
const swapped: Kinds = { Call: Kind.Name };
const F = swapped as unknown as typeof Kind;
function callee(n: Node_): string {
  if (n.kind !== F.Call) return "-";
  return String((n as Call).callee);
}
console.log(callee(new Name()), callee(new Call()));
