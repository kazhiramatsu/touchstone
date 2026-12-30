// What a field holds is asked for where the class makes its instances, and of a getter too, which the library may have
// given the instance under that name. Nobody calls the getter there: what others may assign stays as it is.
let seen: string | number = "a";
const count = (): void => { seen = 1; };
const odd = { get next(): number { count(); return 1; } };
class Leaf { }
class Node1 { next: Leaf | undefined = new Leaf(); }
seen = "b";
const node = new Node1();
console.log(seen.length, node.next !== undefined);
seen = "c";
console.log(odd.next, typeof seen);

// (parentheses around what a part of a pattern is assigned to change nothing)
const strange: any = { set other(x: number) { count(); console.log(x); } };
({ other: (seen) } = { other: "d" } as { other: string });
console.log(seen.length);
({ next: (node.next), other: (seen) } = { next: undefined, other: "f" } as { next: undefined; other: string });
console.log(seen.length, node.next);
strange.other = 3;
console.log(typeof seen);

// (nor does it where one that has been made before has got a getter under that name)
class Node2 { next: Leaf | undefined = new Leaf(); }
Object.defineProperty(new Node2(), "next", { get: () => { count(); return undefined; } });
seen = "g";
const after = new Node2();
console.log(seen.length, after);
export {};
