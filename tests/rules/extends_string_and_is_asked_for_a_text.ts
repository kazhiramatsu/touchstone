// open: 5:45
// (`super(...)` asks what it is given for its text)
class A { a = "a"; }
class S extends String { constructor(x: any) { super(x); } }
const o: any = { toString(): string { const x: A = this as any; return typeof x; } };
console.log(new S(o).length);
