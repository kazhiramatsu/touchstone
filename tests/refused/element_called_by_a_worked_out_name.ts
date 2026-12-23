// no rule: 5:13
// By a name that nobody knows an array may give one of its methods as well, which are as good as something from outside: that is
// called for the array then.
const calls: any = [function (this: any, x: number): any { return this; }], zero: string = ["0"].join("");
console.log(calls[zero](1) === calls);
