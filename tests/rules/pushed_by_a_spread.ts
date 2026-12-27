// open: 24:9, 27:9
// What a spread hands to `push`, `unshift`, `concat`, `splice` and `toSpliced` is put into the array one by one: where it gives
// nothing, nothing is put there. So undefined is among it only where the spread gives that, as it does for a hole.
class A { a = 1; }
class B { b = 2; }
const some = (n: number): A[] => { const xs: A[] = []; for (let i = 0; i < n; i++) xs.push(new A()); return xs; };

const pushed: A[] = [];
pushed.push(...some(2)), pushed.push(new A(), ...some(0)), pushed.push(...new Map([["a", new A()]]).values(), ...some(7));
for (const x of pushed) console.log(x.a);
const front: A[] = [];
front.unshift(...some(1));
for (const x of front) console.log(x.a);
const cut: A[] = [];
cut.splice(0, 0, ...some(6));
for (const x of cut.toSpliced(0, 1, ...some(1))) console.log(x.a);
const lists: A[][] = [some(2), some(0)];
for (const x of some(1).concat(...lists)) console.log(x.a);

const holes: any[] = [new A()];
holes.length = 3;
const wide: any[] = [];
wide.push(...holes);
{ const x: A = wide[1]; console.log(x); }
const others: any[] = [];
others.push(...[1, 2, 3, 4, 5].map((n) => (n > 4 ? new B() : new A())));
{ const x: A = others[4]; console.log(x); }
