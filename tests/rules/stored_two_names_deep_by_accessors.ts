// open: 6:1, 6:57, 7:1, 7:66
// And where the one or the other is read or stored by an accessor it is what that gives, or makes of it.
class Turning { private i = 0; get p(): { c?: any } { return this.i++ ? {} : { c: 1 }; } }
class Dropping { get c(): any { return "s"; } set c(_x: any) { /* nothing */ } }
class Keeping { private v: any = undefined; get c(): any { return this.v; } set c(x: any) { this.v = x; } }
function turning(o: Turning): number { o.p.c = 1; const x: number = o.p.c; return x; }
function dropping(o: { p: Dropping }): number { o.p.c = 1; const x: number = o.p.c; return x; }
function keeping(o: { p: Keeping }): number { o.p.c = 1; const x: number = o.p.c; return x; }
console.log(turning(new Turning()), dropping({ p: new Dropping() }), keeping({ p: new Keeping() }));
export {};
