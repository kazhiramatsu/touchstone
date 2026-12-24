// open: 10:37, 10:41, 10:42
// A class that stores whatever tag it is given is let through by every test of the tag.
enum Kind { Name, Call }
class Node_ { kind: Kind; constructor(kind: Kind) { this.kind = kind; } }
class Call extends Node_ { callee = "f"; constructor() { super(Kind.Call); } }
class Token extends Node_ { constructor(kind: Kind) { super(kind); } }
const kinds = [Kind.Name, Kind.Call];
function callee(n: Node_): string {
  // the cast, and the object of the access after it
  if (n.kind === Kind.Call) { const s = (n as Call).callee; return String(s); }
  return "-";
}
for (const k of kinds) console.log(callee(new Token(k)), callee(new Call()));
