// open: 11:7, 11:14, 11:34, 11:41, 11:58, 11:77, 11:102, 11:109, 11:121, 11:128, 12:13, 12:18, 12:26, 12:31, 14:7, 14:69, 16:5, 17:15, 17:61, 17:62, 17:105, 18:15, 18:54, 18:55, 18:98
// tested: 11:14, 11:41, 11:77, 11:109, 11:128, 17:15, 18:15; open: 14:7, 14:69, 17:61, 17:62, 18:54, 18:55
// A cast throws what is none of its classes, and so does what a generic function gives for its T (--tested-casts).
class A { a: string = "a"; }
class B { b: string = "b"; }
class Below extends A { below: string = "below"; }
const held = new Map<string, any>([["a", new A()], ["b", new B()], ["below", new Below()]]);
function get<T>(k: string): T { return held.get(k); }
class Box<T> { kept: any; constructor(kept: any) { this.kept = kept; } take(): T { return this.kept; } get value(): T { return this.kept; } }
const box = new Box<A>(held.get("a"));
const x: A = held.get("a") as A, y: A = get<A>("below"), z: A | undefined = get<A | undefined>("c"), w: A = box.take(), v: A = <A>held.get("a");
console.log(x.a, y.a, z, w.a, v.a);
// (a getter is no function that is called with a T, and where nothing else can stand there is nothing to test)
const given: A = box.value, sure: A = new Below() as A; console.log(given.a, sure.a);
// what throws does not come any further
let after: A = new A();
try { after = held.get("b") as A; } catch (e) { console.log((e as Error).name); } finally { console.log(after.a); }
try { after = get<A>("b"); } catch (e) { console.log((e as Error).name); } finally { console.log(after.a); }
