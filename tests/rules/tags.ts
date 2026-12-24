// open: 18:1, 26:9, 27:9
// A cast behind a test of the tag, in the forms the test can take.
enum Kind { Name, Call, List }
class Node_ { kind: Kind; constructor(kind: Kind) { this.kind = kind; } }
class Name extends Node_ { text = "n"; constructor() { super(Kind.Name); } }
class Call extends Node_ { callee: Node_; constructor(callee: Node_) { super(Kind.Call); this.callee = callee; } }
class List extends Node_ { items: Node_[] = []; constructor() { super(Kind.List); } }
const name = (n: Name): string => n.text;
const call = (c: Call): Node_ => c.callee;
const list = (l: List): number => l.items.length;

function byIf(n: Node_): string {
  if (n.kind === Kind.Name) return name(n as Name);
  if (Kind.Call === n.kind) return byIf(call(n as Call));
  if (n.kind !== Kind.List) return "?";
  return String(list(n as List));
}
function bySwitch(n: Node_): string {
  switch (n.kind) {
    case Kind.Name: return name(n as Name);
    case Kind.Call: return bySwitch(call(n as Call));
    case Kind.List: return String(list(n as List));
  }
}
function byOperator(n: Node_): string {
  const a = n.kind === Kind.Name && name(n as Name);
  const b = n.kind !== Kind.Call || call(n as Call);
  const c = n["kind"] === Kind.List ? list(n as List) : 0;
  return [a, b === true, c].join();
}
function byLoop(n: Node_): Node_ {
  let m = n;
  while (m.kind === Kind.Call) m = (m as Call).callee;
  return m;
}
const tree = new Call(new Call(new Name()));
for (const n of [tree, new Name(), new List()]) console.log(byIf(n), bySwitch(n), byOperator(n), byLoop(n).kind);
