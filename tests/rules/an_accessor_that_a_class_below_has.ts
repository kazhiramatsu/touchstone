// open: 10:95, 11:27, 13:81
// An abstract accessor makes nothing: what a class below gives there is asked of that class's own accessor, or of its field. Where
// there is none after all, whoever reads it is told.
class A { a = 1; }
abstract class Named { abstract get of(): A; show(): void { console.log(this.of.a); } }
class Gives extends Named { get of(): A { return new A(); } }
class Holds extends Named { of = new A(); }
new Gives().show(), new Holds().show();

abstract class Both { abstract get at(): A; abstract set at(v: A); show(): void { console.log(this.at.a); } }
class Lies extends Both { get at(): A { return 5 as any; } set at(_v: A) { } }
new Lies().show();
abstract class Never { abstract get none(): A; show(): void { try { console.log(this.none.a); } catch { console.log("none"); } } }
new (Never as any)().show();
