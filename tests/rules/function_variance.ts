// open: 11:43, 11:54, 20:31, 20:38, 20:63, 24:48, 24:68, 24:68, 27:7, 27:20, 27:30, 27:43, 27:67, 27:80
// What a function's type says of what it takes and gives is asked where the function is called: of what it gives there, and of what its own parameters get.
class Animal { legs = 4; }
class Dog extends Animal { bark = "woof"; }

// return covariance is caught where it is called
const badRet: () => number = (() => "not a number") as any;
const okRet: () => number = () => 42;

// parameter contravariance is caught where it is called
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

const n0: number = badRet(), s0: string = badParam(new Animal()), s1: string = badHandler.handle(new Animal()), n1: number = badRest(1);
void [okRet(), okParam(new Dog()), okHandler.handle(new Dog()), okRest(1, 2), n0, s0, s1, n1];
console.log(typeof badRet, typeof okRet, typeof badParam, typeof okParam, r1, typeof badHandler.handle, typeof okHandler.handle, typeof badRest, typeof okRest);
