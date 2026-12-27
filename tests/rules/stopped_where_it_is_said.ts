// first: 
// (under `--first` a value stops where a type is said that it is plainly none of. A variable is read in other places as well, for what it is.)
class A { a = 1; }
let loose: any = "l";
const never = (): A => { const n: A = loose; return n; }, nor = (): void => { const [m = loose]: A[] = []; void m; }; void never; void nor;
const whole: any = loose, again: string = loose;
console.log(whole, again, loose === "l" ? "as it is" : "");
