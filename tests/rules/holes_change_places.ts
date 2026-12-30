// open: 4:16, 4:17, 4:53, 6:7, 7:1, 8:7, 10:7, 11:1, 11:1, 12:7, 14:7, 15:1, 15:1, 16:7, 18:7, 19:1, 19:1, 20:7
// What moves the elements of an array moves its holes too: there may be one where something has been from the beginning.
export {};
const hollow = (xs: string[]): string[] => { delete xs[0]; return xs; };

const pushed = hollow(["a", "b"]);
pushed.unshift("n");
const first: string = "1" in pushed ? "" : (pushed as any).kind;

const sorted = hollow(["a", "b"]);
sorted.sort();
const second: string = "1" in sorted ? "" : (sorted as any).kind;

const turned = hollow(["a", "b"]);
turned.reverse();
const third: string = "1" in turned ? "" : (turned as any).kind;

const moved = hollow(["a", "b"]);
moved.copyWithin(1, 0);
const fourth: string = "1" in moved ? "" : (moved as any).kind;

const left = hollow(["a", "b"]);
const fifth: string = "1" in left ? "" : (left as any).kind;

console.log(String(first), String(second), String(third), String(fourth), String(fifth));
