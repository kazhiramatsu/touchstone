// open: 5:13, 5:102
// What a class has as a getter or a method that nobody has read is there all the same when the instance is asked for its names.
class B { b = 2; }
class G { get x(): B { return new B(); } m(): number { return 1; } }
const of = (o: { x: B }): string => typeof o, m = (o: { m(): number }): string => typeof o, wrong = (o: { m: number }): string => typeof o;
console.log(of(new G()), m(new G()), wrong(new G() as any));
