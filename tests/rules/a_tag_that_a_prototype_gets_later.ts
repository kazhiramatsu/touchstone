// open: 17:7, 17:11, 18:24
// An instance has not the tag that is asked for, and its class's prototype gets it afterwards, when the instance has been asked
// already: then it is let through.
class A { x = 1; }
class B { y = 2; }
interface Tagged { tag?: string }
function give(to: object, depth: number): void {
  if (depth > 0) return give(to, depth - 1);
  (to as Tagged).tag = "b";
}
const later = [(): object => A.prototype];
function asked(v: Tagged): Tagged | undefined { return v.tag === "b" ? v : undefined; }

asked(new A());
for (const f of later) give(f(), 3);
const found = asked(new A());
const b = found as unknown as B;
if (found) console.log(b.y);
