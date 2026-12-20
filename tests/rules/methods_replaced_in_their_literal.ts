// A method of a literal may give way to what comes behind it: under a name that is worked out, or out of another object.
const m: any = "m", given: any = (): any => "given", more: any = { m: (): any => "more" };
const one: any = { m(): any { return "own"; }, [m]: given };
const two: any = { m(): any { return "own"; }, ...more };
const three: any = { m(): any { return "own"; }, [m]: 5 };
const four: any = { m(): any { return "own"; }, [m + "n"]: given };
console.log(one.m(), given(), two.m(), three.m, four.m(), four.mn());
