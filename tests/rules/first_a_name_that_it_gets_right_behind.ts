// open: 8:7, 8:55, 8:95, 8:95, 12:7, 12:15, 12:46, 12:61
// first: 8:55, 12:7, 12:15, 12:46, 12:61
// Where a function is made it has not got the name yet that the next statement gives it. Nothing goes wrong there: nobody can have asked for it.
interface Run { (n: number): number; label: string; at: number }
const twice = ((n: number) => n * 2) as Run;
twice.label = "twice";
twice.at = 2;
const wrong: Run = twice.label === "twice" ? twice : (JSON.parse("5") as Run), size: number = wrong.label.length;
const o = {} as { a: number; b: string };
o.a = 1;
o.b = "b";
const never = o as unknown as { a: string }, text: string = never.a;
console.log(twice(2), size, o.b, text);
export {};
