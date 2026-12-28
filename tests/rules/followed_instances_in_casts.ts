// open: 5:44, 5:48, 5:70, 7:44, 7:48, 7:58, 7:70, 10:62, 10:68, 10:85, 10:93
// A cast to a class that is tested lets a proxy of an instance through, whatever its trap gives: that stays open.
class Box { a = 1; }
const good: unknown = new Proxy(new Box(), {}), bad: unknown = new Proxy(new Box(), { get: () => "s" });
const sure = (x: unknown): void => { const b = x as Box, n: number = b.a; console.log(n); };
sure(good); sure(new Box()); try { sure({ a: 1 }); } catch { console.log("none"); }
const lied = (x: unknown): void => { const b = x as Box, n: number = b.a; console.log(n); };
lied(bad); try { lied(5); } catch { console.log("none"); }
// (what comes from one place in the text is one thing here: of two that are asked differently each may give what the other does)
const make = (by: any): unknown => new Proxy(new Box(), by), two = make({}) as Box, three = make({ get: () => "s" }) as Box; console.log(two, three);
export {};
// tested: 5:48; open: 7:44, 7:48, 7:58, 7:70, 10:62, 10:68, 10:85, 10:93
