// open: 15:7
// in part: 9:7, 9:21, 11:25, 11:30, 13:7, 13:15, 13:20, 15:35
// open:
// in part:
// TypeScript says `never[]` of an empty list that is handed over before anybody has said what comes into it: it is a list, and what is
// taken out of it is asked for by itself.
class Box<T> { constructor(readonly value: T) {} }
const same = <T>(x: T): T => x;
const box = new Box([]), names: Box<string[]> = box;
names.value.push("a");
const early: string[] = same([]);
early.push("b");
const wrong = same([]), others: string[] = wrong;
others.push("c");
const first: number | undefined = wrong[0];
const still = new Box([]);
console.log(names.value.length, early.length, first, still.value.length);
