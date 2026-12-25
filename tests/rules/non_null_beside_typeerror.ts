// open: 13:9, 14:15, 16:11, 17:17
// tested: 13:16, 16:18
// A non-null assertion still throws the engine's TypeError even when the program declares its own TypeError.
class A { a = 1; }
class TypeError {
  constructor(_msg: string) {
    console.log("user TypeError");
  }
}
const maybe: A | undefined = Math.random() < 0 ? undefined : new A();
const none: A | undefined = Math.random() < 0 ? new A() : undefined;
function check(): void {
  const x: A = maybe!;
  console.log(x.a);
  try {
    const y: A = none!;
    console.log(y.a);
  } catch (e) {
    console.log("caught user:", e instanceof TypeError, "caught Error:", e instanceof Error);
  }
}
check();
void new TypeError("direct");
