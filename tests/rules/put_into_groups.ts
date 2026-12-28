// open: 11:25, 12:7, 12:82, 12:118, 12:143, 14:114
// `groupBy` gives a new list for each thing that the function says, and under any other name nothing: the object inherits from nobody.
// in part: 7:7, 7:90
interface Person { name: string; age: number }
const people: Person[] = [{ name: "a", age: 1 }, { name: "b", age: 2 }];
const by = Object.groupBy(people, (p) => (p.age > 1 ? "old" : "young")), old: Person[] = by.old ?? [];
const counted = Object.groupBy(people, (p, i) => i + p.age), one: Person[] | undefined = counted[1];
const members: Map<boolean, Person[]> = Map.groupBy(people, (p) => p.age > 1), grown: Person[] = members.get(true) ?? [];
for (const [k, v] of members) { const is: boolean = k; console.log(is, v.length); }
grown.push({ name: "c", age: 3 });
console.log(old.length, old[0]?.name, one?.length, members.get(true)?.length, people.length, members instanceof Map);
const lost: Person[] = by.young!, letters: any = Object.groupBy("ab", (c) => c), none: undefined = letters.toString, a: string[] = letters.a, b: number[] = letters.b;
console.log(lost, none, a, b);
const asked: any = Object.groupBy(new Set([1]), ((x: any): any => ({ toString() { return "k" + x; } })) as any), k: string[] = asked.k1;
console.log(k);
export {};
