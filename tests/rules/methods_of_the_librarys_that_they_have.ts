// open: 9:73, 10:51, 12:83
// in part: 8:24, 9:3, 9:102, 10:3
// as a library
// A method that a type of a caller's has from one of the library's does with what it is handed what its type says, but for what that leaves open: what
// becomes of a `thisArg` nobody knows. And an array of theirs is one, whatever else its type says of it.
class A { a = 1; }
export interface Pushes extends Array<(x: number) => void> { more: number }
export function pushes(l: Pushes): void {
  l.push((x) => { const p1: number = x; void p1; }, (x: any) => { const p2: string = x; void p2; }); l.forEach((f) => { f(1); });
  l.forEach((f) => { f(2); }, (x: any) => { const p3: string = x; void p3; });
}
export function tagged(l: A[] & { tag: string }): void { l.forEach((x) => { const p4: string = x as any; void p4; const p5: A = x; void p5; }); }
// nobody calls: 6:1
