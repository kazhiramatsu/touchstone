// open: 6:48, 6:65
// The length of what is no array may be another each time it is asked for: that an array has got as many elements says nothing later.
let holes = 0, many = 5;
class Counted { get length(): number { return many; } }
function filled(like: any): number[] { const xs: number[] = []; for (let i = 0; i < like.length; i++) xs.push(i); many = 9; xs.length = like.length; return xs; }
function read(xs: number[]): void { for (const x of xs) { const n: number = x; if (n === undefined) holes++; } }
read(filled(new Counted())); console.log(holes);
