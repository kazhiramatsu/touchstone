// open: 
// in part: 5:20
// A match takes the elements of the array that `concat` is given, and does not keep the array itself.
class A { a = 1; }
const match: any = new FormData().getAll("x"), mine: any[] = [undefined];
console.log(match.concat(mine).length);
const x: A | undefined = mine[0]; console.log(x);
