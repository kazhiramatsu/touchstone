// open: 
// in part: 5:7, 5:30
// A match takes the elements of the array that `concat` is given, and does not keep the array itself.
class A { a = 1; }
const re = /a/, match: any = re.exec("a"), mine: any[] = [undefined];
console.log(match.concat(mine).length);
const x: A | undefined = mine[0]; console.log(x);
