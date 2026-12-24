// open: 5:9, 5:42, 5:42, 9:27, 11:1, 11:1, 12:1, 12:1, 13:1, 13:1, 14:1, 14:1, 15:3, 15:3, 16:1, 16:1, 17:1, 17:1
// The object of a member access is asked for its class also inside the class itself, and once where it is read and stored.
class A {
  a: string = "a"; n: number = 1; next: any; [other: string]: any;
  first(xs: A[]): string { return typeof xs[0]!.a; }
  mine(): string { return typeof this.a; }
}
class B { b: string = "b"; n: number = 1; }
const bad: any = new B(), xs: A[] = [bad], key: string = "n";
console.log(new A().first(xs), new A().mine());
xs[0]!.n += 1;
xs[0]!["n"] -= 1;
xs[0]![key] *= 2;
xs[0]!.n++;
--xs[0]!["n"];
xs[0]!.next ??= 1;
xs[0]!["next"] &&= 2;
console.log(bad.n, bad.next);
