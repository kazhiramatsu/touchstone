// open: 4:11, 7:7
// A timer keeps what its function is to be called with, and whoever has the timer finds it there.
class A { a = 1; }
class B { b = 2; }
const held: any = { p: undefined };
const timer: any = setTimeout((): void => { }, 0, held); timer._timerArgs[0].p = new B();
const x: A = held.p; console.log(x);
