// open: 8:11
// Two sides with as many ways each, one of them twice on the one side: the other has one more that is not among them.
type Any = string | boolean | number;
const isText = (x: Any): x is string => typeof x === "string", isYes = (x: Any): x is boolean => typeof x === "boolean", isNumber = (x: Any): x is number => typeof x === "number";
function one(x: Any, k: number): boolean { switch (k) { case 1: return isText(x); case 2: return isYes(x); case 3: return isText(x); } return false; }
function two(x: Any, k: number): boolean { switch (k) { case 1: return isText(x); case 2: return isYes(x); case 3: return isNumber(x); } return false; }
function either(x: Any, k: number, j: number): x is string | boolean { if (j > 1) return one(x, k); else return two(x, k); }
const f = (x: Any, k: number, j: number): string | boolean => (either(x, k, j) ? x : "");
console.log(f(5, 3, 0), f("a", 1, 2));
