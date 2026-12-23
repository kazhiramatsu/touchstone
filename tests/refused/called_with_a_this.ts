// no rule: 5:49
// One of the library's own things is called by a name that something else has as well: what it does there nobody says.
class B { b = 2; }
const f: any = (x: any): any => x;
for (const c of [console, { log: f }] as any[]) c.log(new B());
