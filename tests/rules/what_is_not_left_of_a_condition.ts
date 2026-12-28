// open: 4:1, 5:1, 6:1, 7:1, 8:1, 9:1, 10:1, 12:1, 14:1
// What a condition leaves of a truth value is still one, and of a text and a number that are truthy nothing is known.
const over = (n: number): boolean => n > 0;
function truth(x: boolean): "a" { if (x) return x as any; return "a"; }
function lie(x: boolean): "a" { if (!x) return x as any; return "a"; }
function notFalse(x: boolean): false { if (x !== false) return x as any; return false; }
function notTrue(x: boolean): true { if (x !== true) return x as any; return true; }
function some(s: string): "a" { if (s) return s as any; return "a"; }
function none(s: string): "a" { if (!s) return s as any; return "a"; }
function number(n: number): 1 { if (n) return n as any; return 1; }
// zero is not the only number that is falsy
function zero(n: number): 0 | 1 { if (!n) return n as any; return 1; }
// one that is another than a truth value of the program's is any of the two
function other(x: boolean, y: boolean): true { if (x !== y) return x as any; return true; }
console.log(truth(over(1)), lie(over(0)), notFalse(over(1)), notTrue(over(0)), some("b"), none(""), number(2), zero(NaN), other(over(0), over(1)));
export {};
