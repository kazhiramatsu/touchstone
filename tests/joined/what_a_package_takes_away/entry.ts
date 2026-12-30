// open: 5:7, 7:1, 7:1, 7:41
// as a library
// A package may do with what it is handed what the type allows by which it gets it: here it takes the `n` out.
import { clear } from "queue";
const box: { n: number } = { n: 1 };
clear(box);
export function read(): number { return box.n; }
read();
