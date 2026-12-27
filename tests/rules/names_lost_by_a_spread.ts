// open: 6:12, 6:13, 6:31, 6:44, 6:45, 6:47, 6:74, 6:75, 9:11, 9:27, 10:7, 10:15, 10:36, 10:44, 10:67, 10:75, 10:98, 10:106, 13:7, 13:46, 13:54, 16:7, 16:63, 16:71, 17:7, 17:44, 17:52, 18:7, 18:28, 18:36, 18:48, 18:56, 18:80, 18:88, 18:112, 18:120, 18:144, 18:152, 21:7, 21:57, 21:70, 22:29
// What a type says is not always what is there itself: what a spread does not find is undefined.
class B { b = 2; }
interface O { x: B }
const tries = (f: () => unknown): unknown => { try { return f(); } catch (e) { return e instanceof TypeError; } };
const of = (o: O): O => ({ ...o }), rest = ({ ...o }: O): O => o, into = (o: O): O => Object.assign({}, o);
// it has it from its class, as a method, by a getter or on the prototype
class G { get x(): B { return new B(); } }
class P { declare x: B; } P.prototype.x = new B();
const g1: B = of(new G()).x; const g2: B = rest(new G()).x; const g3: B = into(new G()).x; const p1: B = of(new P()).x;
console.log(g1, g2, g3, p1);
// (from an object above it)
const up: O = Object.create({ x: new B() }), u1: B = of(up).x;
console.log(u1);
// (it has been taken away, it has only a setter, and it never was there)
const gone: O = { x: new B() }; delete (gone as any).x; const d1: B = of(gone).x;
const set: O = { set x(b: B) { } } as any, s1: B = of(set).x;
const none: O = {} as any, n1: B = of(none).x, n2: B = of(undefined as any).x, n3: B = of([new B()] as any).x, n4: B = of((() => 1) as any).x, n5: B = of(JSON.parse("{}")).x;
console.log(d1, s1, n1, n2, n3, n4, n5);
// (an error keeps its message to itself)
const err: { message: string } = { ...new Error("m") }, m1: string = err.message;
console.log(m1, tries(() => n1.b));
