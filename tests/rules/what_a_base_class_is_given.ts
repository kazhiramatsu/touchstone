// open: 4:16, 4:82
// What a base class's constructor is given is told apart by the class that is made, on every way to the field: the
// constructor's own variables are others for each of them.
class Kinded { kind: string; constructor(kind: string) { const local = kind; let other: string; other = local; this.kind = other; } }
class One extends Kinded { one: string = "1"; constructor() { super("one"); } }
class Two extends Kinded { constructor() { super("two"); } }
const which = (x: Kinded): string => (x.kind === "one" ? typeof (x as One).one : "another");
console.log(which(new One()), which(new Two()));
