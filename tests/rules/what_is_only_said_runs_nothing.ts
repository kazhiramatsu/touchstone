// open: 14:67, 16:72
// An abstract accessor is only said: there is nothing to run, and what stands below may be a field.
abstract class Host { abstract get name(): string | undefined; t: string | undefined = "a"; go(): string { return this.name + ""; } }
class Holds extends Host { name: string | undefined = "a"; }
const out: any[] = [];
function field(a: Holds): void { if (a.name !== undefined) { out.push(1); const s: string = a.name; out.push(s); } }
field(new Holds()); const b = new Holds(); b.name = undefined; field(b);
function read(a: Host): void { if (a.t !== undefined) { a.go(); const s: string = a.t; out.push(s); } }
read(new Holds()); const c = new Holds(); c.t = undefined; read(c);
// (and where one is written, it runs)
abstract class Base { abstract get kind(): string | undefined; t: string | undefined = "a"; go(): string { return this.kind + ""; } }
let n = 0;
class Runs extends Base { get kind(): string | undefined { this.t = undefined; return n++ % 2 ? undefined : "k"; } }
function twice(a: Runs): void { if (a.kind !== undefined) { const s: string = a.kind; out.push(s); } }
twice(new Runs());
function other(a: Base): void { if (a.t !== undefined) { a.go(); const s: string = a.t; out.push(s); } }
other(new Runs());
export {};
