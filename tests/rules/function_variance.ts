// open: 7:7, 11:7, 11:43, 11:54, 20:7, 20:31, 20:38, 20:63, 24:48, 24:68, 24:68
// Function-type goals require both return-type covariance and parameter-type contravariance, even without internal call sites.
class Animal { legs = 4; }
class Dog extends Animal { bark = "woof"; }

// return covariance caught even when never called internally
const badRet: () => number = (() => "not a number") as any;
const okRet: () => number = () => 42;

// parameter contravariance caught even when never called internally
const badParam: (x: Animal) => string = ((x: Dog) => x.bark) as any;
const okParam: (x: Dog) => Animal = (_x: Animal) => new Dog();

// sound callback passed to function-typed parameter
function take(cb: (x: Animal) => number): number { return cb(new Animal()); }
const r1: number = take((x: Animal) => x.legs);

// unsound contravariant callback (bivariant method style)
interface Handler { handle(x: Animal): string; }
const badHandler: Handler = { handle(x: Dog): string { return x.bark; } };
const okHandler: Handler = { handle(x: Animal): string { return String(x.legs); } };

// optional and rest parameters
const badRest: (...xs: number[]) => number = ((...xs: string[]) => xs[0]?.length ?? 0) as any;
const okRest: (...xs: number[]) => number = (...xs: number[]) => xs.length;

console.log(typeof badRet, typeof okRet, typeof badParam, typeof okParam, r1, typeof badHandler.handle, typeof okHandler.handle, typeof badRest, typeof okRest);
